const ethers = require('ethers');

class BlockchainEventListener {
    constructor(fastify) {
        this.fastify = fastify;
        this.provider = null;
        this.icoContract = null;
        this.isListening = false;
    }

    async initialize() {
        try {
            console.log('🔗 Initializing blockchain event listener...');
            
            // Setup provider
            const rpcUrl = process.env.RPC_URL || 'https://data-seed-prebsc-1-s1.binance.org:8545';
            this.provider = new ethers.providers.JsonRpcProvider(rpcUrl);
            
            // Setup contract
            const icoAddress = process.env.ICO_CONTRACT;
            if (!icoAddress) {
                throw new Error('ICO_CONTRACT address not found in environment variables');
            }
            
            // Full ABI for all possible events
            const icoAbi = [
                "event TokensBought(address indexed buyer, uint256 indexed paymentMethod, uint256 paymentAmount, uint256 tokenAmount, uint256 timestamp)",
                "event TokenPurchased(address indexed buyer, address indexed paymentToken, uint256 paymentAmount, uint256 tokenAmount, uint256 timestamp)",
                "event Purchase(address indexed buyer, address indexed token, uint256 amount, uint256 timestamp)"
            ];
            
            this.icoContract = new ethers.Contract(icoAddress, icoAbi, this.provider);
            
            console.log(`✅ Connected to contract: ${icoAddress}`);
            console.log(`✅ RPC URL: ${rpcUrl}`);
            
            return true;
        } catch (error) {
            console.error('❌ Failed to initialize blockchain listener:', error);
            return false;
        }
    }

    async fetchHistoricalTransactions() {
        try {
            console.log('🔍 Fetching historical transactions...');
            
            if (!this.icoContract) {
                const initialized = await this.initialize();
                if (!initialized) {
                    throw new Error('Failed to initialize blockchain listener');
                }
            }

            const currentBlock = await this.provider.getBlockNumber();
            const fromBlock = Math.max(0, currentBlock - 10000); // Last 10000 blocks
            
            console.log(`� Scanning blocks ${fromBlock} to ${currentBlock}...`);

            // Try different event names
            const eventNames = ['TokensBought', 'TokenPurchased', 'Purchase'];
            
            for (const eventName of eventNames) {
                try {
                    console.log(`🔍 Looking for ${eventName} events...`);
                    
                    const filter = this.icoContract.filters[eventName]();
                    const events = await this.icoContract.queryFilter(filter, fromBlock, currentBlock);
                    
                    console.log(`📈 Found ${events.length} ${eventName} events`);
                    
                    for (const event of events) {
                        await this.processHistoricalEvent(event, eventName);
                    }
                    
                } catch (error) {
                    console.log(`⚠️ No ${eventName} events found or error: ${error.message}`);
                }
            }
            
            console.log('✅ Historical transaction fetch completed');
            
        } catch (error) {
            console.error('❌ Error fetching historical transactions:', error);
        }
    }

    async processHistoricalEvent(event, eventName) {
        try {
            console.log(`📝 Processing ${eventName} event:`, event.transactionHash);
            
            // Check if transaction already exists
            const existingTx = await this.fastify.mysql.query(
                'SELECT * FROM ico_purchases WHERE trans_hash = ?',
                [event.transactionHash]
            );

            if (existingTx.length > 0) {
                console.log('⚠️ Transaction already exists:', event.transactionHash);
                return;
            }

            let buyer, paymentToken, paymentAmount, tokenAmount;

            // Handle different event structures
            if (eventName === 'TokensBought') {
                buyer = event.args.buyer;
                paymentAmount = event.args.paymentAmount;
                tokenAmount = event.args.tokenAmount;
                paymentToken = this.getPaymentTokenFromMethod(event.args.paymentMethod);
            } else if (eventName === 'TokenPurchased') {
                buyer = event.args.buyer;
                paymentToken = event.args.paymentToken;
                paymentAmount = event.args.paymentAmount;
                tokenAmount = event.args.tokenAmount;
            } else if (eventName === 'Purchase') {
                buyer = event.args.buyer;
                paymentToken = event.args.token;
                paymentAmount = event.args.amount;
                tokenAmount = event.args.amount; // This might need adjustment
            }

            if (!buyer || !paymentAmount || !tokenAmount) {
                console.log('⚠️ Missing required event data, skipping');
                return;
            }

            // Get payment type
            const paymentType = this.getPaymentType(paymentToken);
            
            // Get USD value
            const usdValue = await this.getUSDValue(paymentToken, paymentAmount);

            // Get user referral info
            const userResult = await this.fastify.mysql.query(
                'SELECT * FROM users WHERE wallet_address = ?',
                [buyer.toLowerCase()]
            );

            const referrerAddress = userResult.length > 0 ? userResult[0].referrer_address : null;

            // Save to database
            await this.fastify.mysql.query(
                `INSERT INTO ico_purchases 
                 (address, crypto_value, payment_type, ptc_tokens, trans_hash, usd_value_of_crypto, sale_type, status, referrer_bonus, referrer_address, created_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    buyer.toLowerCase(),
                    ethers.utils.formatEther(paymentAmount),
                    paymentType,
                    ethers.utils.formatEther(tokenAmount),
                    event.transactionHash,
                    usdValue,
                    'presale',
                    'success',
                    '0',
                    referrerAddress || '',
                    new Date(event.args.timestamp * 1000) // Convert timestamp to date
                ]
            );

            console.log('✅ Historical transaction saved:', event.transactionHash);

            // Handle referral bonus
            if (referrerAddress && referrerAddress !== process.env.OWNER_WALLET) {
                await this.handleReferralBonus(buyer, referrerAddress, tokenAmount);
            }

        } catch (error) {
            console.error('❌ Error processing historical event:', error);
        }
    }

    getPaymentTokenFromMethod(paymentMethod) {
        // Convert payment method index to token address
        const methodToToken = {
            0: '0x0000000000000000000000000000000000000000', // BNB
            1: '0xA639f7B86023732061A1576c10295C8d6CD8f1d1', // USDT
            2: '0xaf45b3dc5940cfaa56bd6024ff044775943c4d3e', // WETH
            3: '0xd62930a9d2403ef24b961c68a3eca8b2f931d7f2'  // WBTC
        };
        return methodToToken[paymentMethod] || '0x0000000000000000000000000000000000000000';
    }

    async startListening() {
        if (this.isListening) {
            console.log('⚠️ Event listener already running');
            return;
        }

        if (!this.icoContract) {
            const initialized = await this.initialize();
            if (!initialized) {
                throw new Error('Failed to initialize blockchain listener');
            }
        }

        try {
            console.log('👂 Starting to listen for all token purchase events...');

            // Listen for all possible events
            this.icoContract.on('TokensBought', async (buyer, paymentMethod, paymentAmount, tokenAmount, timestamp, event) => {
                console.log('🎯 TokensBought event detected!');
                await this.processHistoricalEvent(event, 'TokensBought');
            });

            this.icoContract.on('TokenPurchased', async (buyer, paymentToken, paymentAmount, tokenAmount, timestamp, event) => {
                console.log('🎯 TokenPurchased event detected!');
                await this.processHistoricalEvent(event, 'TokenPurchased');
            });

            this.icoContract.on('Purchase', async (buyer, token, amount, timestamp, event) => {
                console.log('🎯 Purchase event detected!');
                await this.processHistoricalEvent(event, 'Purchase');
            });

            this.isListening = true;
            console.log('✅ Blockchain event listener started successfully');

        } catch (error) {
            console.error('❌ Failed to start event listener:', error);
            throw error;
        }
    }

    getPaymentType(tokenAddress) {
        const tokenMap = {
            '0x0000000000000000000000000000000000000000': 'BNB',
            '0xA639f7B86023732061A1576c10295C8d6CD8f1d1': 'USDT',
            '0xaf45b3dc5940cfaa56bd6024ff044775943c4d3e': 'WETH',
            '0xd62930a9d2403ef24b961c68a3eca8b2f931d7f2': 'WBTC'
        };
        
        return tokenMap[tokenAddress.toLowerCase()] || 'UNKNOWN';
    }

    async getUSDValue(paymentToken, paymentAmount) {
        const paymentType = this.getPaymentType(paymentToken);
        
        const conversionRates = {
            'BNB': 300,
            'USDT': 1,
            'WETH': 2000,
            'WBTC': 45000
        };
        
        const rate = conversionRates[paymentType] || 1;
        const amountInEth = parseFloat(ethers.utils.formatEther(paymentAmount));
        return (amountInEth * rate).toFixed(2);
    }

    async handleReferralBonus(buyer, referrerAddress, tokenAmount) {
        try {
            const existingReferral = await this.fastify.mysql.query(
                'SELECT * FROM referral_claims WHERE referrer_id = ? AND referred_user_id = ?',
                [referrerAddress, buyer.toLowerCase()]
            );

            if (existingReferral.length > 0) {
                console.log('⚠️ Referral bonus already processed');
                return;
            }

            const bonusAmount = ethers.utils.formatEther(tokenAmount) * 0.10;

            await this.fastify.mysql.query(
                `INSERT INTO referral_claims 
                 (referrer_id, referred_user_id, amount, status, created_at, updated_at)
                 VALUES (?, ?, ?, 'Pending', NOW(), NOW())`,
                [referrerAddress, buyer.toLowerCase(), bonusAmount.toFixed(2)]
            );

            console.log(`✅ Referral bonus created: ${bonusAmount.toFixed(2)} tokens for ${referrerAddress}`);

        } catch (error) {
            console.error('❌ Error handling referral bonus:', error);
        }
    }

    async stopListening() {
        if (this.icoContract && this.isListening) {
            this.icoContract.removeAllListeners();
            this.isListening = false;
            console.log('🛑 Blockchain event listener stopped');
        }
    }
}

module.exports = BlockchainEventListener;
