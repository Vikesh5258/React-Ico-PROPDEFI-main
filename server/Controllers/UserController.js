const dotenv = require('dotenv').config()
const ethers = require('ethers')
const BN = require('bignumber.js')
const TOKEN_DECIMALS = parseInt(process.env.TOKEN_DECIMALS ?? '18', 10);
const fastify = require('fastify')({
  ajv: {
    customOptions: {
      allErrors: true, 
      keywords: ['errorMessage']
    }
  }
});

fastify.register(require('ajv-errors'));

module.exports = async function (fastify, opts) {
    function generateReferralId() {
        const prefix = 'REFKDO';
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        const remainingLength = 15 - prefix.length; 
        let randomPart = '';
        for (let i = 0; i < remainingLength; i++) {
          randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return prefix + randomPart;
      }
      
      // fastify.get('/RegisterNewUser', {
      //   schema: {
      //     querystring: {
      //       type: 'object',
      //       required: ['wallet_address'],
      //       properties: {
      //         wallet_address: { type: 'string' },
      //         ref_id: { type: 'string' }
      //       }
      //     }
      //   }
      // }, async (request, reply) => {
      //   try {
      //     const { wallet_address, ref_id } = request.query;
      
      //     const existingUsers = await fastify.mysql.query(
      //       'SELECT * FROM users WHERE wallet_address = ?',
      //       [wallet_address]
      //     );
      
      //     if (existingUsers.length > 0) {
      //       const user = existingUsers[0];
      //       console.log(user, 'user');
      
      //       if (ref_id && user.referred_by === 'ADMIN') {
      //         const refData = await fastify.mysql.query(
      //           'SELECT * FROM users WHERE PTC_REF_ID = ?',
      //           [ref_id]
      //         );
      
      //         if (refData.length === 0) {
      //           return reply.code(400).send({
      //             status: false,
      //             msg: 'Invalid referral ID'
      //           });
      //         }
      
      //         const referrer_wallet = refData[0].wallet_address;
      
      //         if (referrer_wallet.toLowerCase() === wallet_address.toLowerCase()) {
      //           return reply.code(400).send({
      //             status: false,
      //             msg: 'You cannot refer yourself'
      //           });
      //         }
      
      //         await fastify.mysql.query(
      //           'UPDATE users SET referred_by = ?, referrer_address = ? WHERE wallet_address = ?',
      //           [ref_id, referrer_wallet, wallet_address]
      //         );
      
      //         return reply.code(200).send({
      //           status: true,
      //           msg: 'User updated with referral info',
      //           userData: {
      //             ...user,
      //             referred_by: ref_id,
      //             referrer_address: referrer_wallet
      //           }
      //         });
      //       }
      
      //       return reply.code(200).send({
      //         status: true,
      //         msg: 'User already saved',
      //         userData: user
      //       });
      //     }
      
      //     let referred_by = 'ADMIN';
      //     let referrer_wallet = process.env.OWNER_WALLET ?? '0x5FcC2fA3a76599f6e672da59CBDC0a37859CD732';
      
      //     if (ref_id) {
      //       const refData = await fastify.mysql.query(
      //         'SELECT * FROM users WHERE PTC_REF_ID = ?',
      //         [ref_id]
      //       );
      
      //       if (refData.length === 0) {
      //         return reply.code(400).send({
      //           status: false,
      //           msg: 'Invalid referral ID'
      //         });
      //       }
      
      //       const fetchedReferrerWallet = refData[0].wallet_address;
      
      //       if (fetchedReferrerWallet.toLowerCase() === wallet_address.toLowerCase()) {
      //         return reply.code(400).send({
      //           status: false,
      //           msg: 'You cannot refer yourself'
      //         });
      //       }
      
      //       referrer_wallet = fetchedReferrerWallet;
      //       referred_by = ref_id;
      //     }
      
      //     const referralId = generateReferralId();
      
      //     await fastify.mysql.query(
      //       'INSERT INTO users (wallet_address, PTC_REF_ID, referred_by, referrer_address) VALUES (?, ?, ?, ?)',
      //       [wallet_address, referralId, referred_by, referrer_wallet]
      //     );
      
      //     return reply.code(200).send({
      //       status: true,
      //       msg: 'New user registered',
      //       userData: {
      //         wallet_address,
      //         PTC_REF_ID: referralId,
      //         referred_by,
      //         referrer_address: referrer_wallet
      //       }
      //     });
      
      //   } catch (err) {
      //     console.error(err);
      //     return reply.code(500).send({
      //       status: false,
      //       msg: 'Something went wrong while registering user'
      //     });
      //   }
      // });
      
      fastify.get('/RegisterNewUser', {
  schema: {
    querystring: {
      type: 'object',
      required: ['wallet_address'],
      properties: {
        wallet_address: { type: 'string' },
        ref_id: { type: 'string' }
      }
    }
  }
}, async (request, reply) => {
  try {
    const { wallet_address, ref_id } = request.query;

    const existingUsers = await fastify.mysql.query(
      'SELECT * FROM users WHERE wallet_address = ?',
      [wallet_address]
    );

    if (existingUsers.length > 0) {
      const user = existingUsers[0];
      console.log(user, 'existing user');

      // If user already has a referral_address/referred_by, don't allow changing
      if (user.referrer_address && user.referrer_address != process.env.OWNER_WALLET) {
        return reply.code(200).send({
          status: true,
          msg: 'User already exists (referral cannot be changed)',
          userData: user
        });
      }

      return reply.code(200).send({
        status: true,
        msg: 'User already saved',
        userData: user
      });
    }

    // ================================
    // Register New User
    // ================================
    let referred_by = 'ADMIN';
    let referrer_wallet = process.env.OWNER_WALLET ?? '0x5FcC2fA3a76599f6e672da59CBDC0a37859CD732';

    if (ref_id) {
      const refData = await fastify.mysql.query(
        'SELECT * FROM users WHERE PTC_REF_ID = ?',
        [ref_id]
      );

      if (refData.length === 0) {
        return reply.code(400).send({
          status: false,
          msg: 'Invalid referral ID'
        });
      }

      const fetchedReferrerWallet = refData[0].wallet_address;

      if (fetchedReferrerWallet.toLowerCase() == wallet_address.toLowerCase()) {
        return reply.code(400).send({
          status: false,
          msg: 'You cannot refer yourself'
        });
      }

      referrer_wallet = fetchedReferrerWallet;
      referred_by = ref_id;
    }

    const referralId = generateReferralId();

    await fastify.mysql.query(
      'INSERT INTO users (wallet_address, PTC_REF_ID, referred_by, referrer_address) VALUES (?, ?, ?, ?)',
      [wallet_address, referralId, referred_by, referrer_wallet]
    );

    return reply.code(200).send({
      status: true,
      msg: 'New user registered',
      userData: {
        wallet_address,
        PTC_REF_ID: referralId,
        referred_by,
        referrer_address: referrer_wallet
      }
    });

  } catch (err) {
    console.error(err);
    return reply.code(500).send({
      status: false,
      msg: 'Something went wrong while registering user'
    });
  }
});

      
    async function splitSign(hash, nonce) {
        var signature = ethers.utils.splitSignature(hash);
        return [signature.v, signature.r, signature.s, nonce];
    }
    
    fastify.post('/createSign', {
      schema: {
          body: {
              type: 'object',
              required: ['index', 'address', 'caller', 'amount'],
              properties: {
                  index: { type: "integer" },
                  address: { type: "string" },
                  caller: { type: "string" },
                  amount: { type: "string" }
              }
          }
      }
  }, async (req, reply) => {
      const { index, address, caller, amount } = req.body;
      try {
        console.log('Request body:', req.body);          
        const rpcUrl = process.env.RPC_URL || 'https://data-seed-prebsc-1-s1.binance.org:8545';
        const provider = new ethers.providers.JsonRpcProvider(rpcUrl);
        let wallet = new ethers.Wallet(process.env.SIGN_KEY, provider);
        console.log(wallet,'wallet')
        var nonce = Math.floor(new Date().getTime() / 1000);
        hash = ethers.utils.solidityKeccak256(["uint256", "address", "address", "uint256", 'uint256'], [index, address, caller, amount.toString(), nonce])
        var msgHash = ethers.utils.arrayify(hash);
        var hash = await wallet.signMessage(msgHash);
        var sign = await splitSign(hash, nonce);   
        console.log(sign,'sign');       
        return reply.code(200).send({ status: true, signature: sign });
      }
      catch (error) {
          console.log('Signature generation error:', error);
          return reply.code(500).send({ status: false, message: "Unable to Generate Signature" });
      }
  });
  fastify.post('/createSignClaim', {
    schema: {
        body: {
            type: 'object',
            required: ['address', 'caller', 'amount'],
            properties: {
                address: { type: "string" },
                caller: { type: "string" },
                amount: { type: "string" }
            }
        }
    }
}, async (req, reply) => {
    const { address, caller, amount } = req.body;
    try {
      console.log('Request body:', req.body);          
      const rpcUrl = process.env.RPC_URL || 'https://data-seed-prebsc-1-s1.binance.org:8545';
      const provider = new ethers.providers.JsonRpcProvider(rpcUrl);
      let wallet = new ethers.Wallet(process.env.SIGN_KEY, provider);
      console.log(wallet,'wallet')
      var nonce = Math.floor(new Date().getTime() / 1000);
      const amounts = ethers.utils.parseUnits(amount.toString(), TOKEN_DECIMALS);
      hash = ethers.utils.solidityKeccak256(["address", "address","uint256", 'uint256'], [caller, address, amounts, nonce])
      var msgHash = ethers.utils.arrayify(hash);
      var hash = await wallet.signMessage(msgHash);
      var sign = await splitSign(hash, nonce);   
      console.log(sign,'sign');       
      return reply.code(200).send({ status: true, signature: sign });
    }
    catch (error) {
        console.log('Signature generation error:', error);
        return reply.code(500).send({ status: false, message: "Unable to Generate Signature" });
    }
});
  
  fastify.post('/savePurchases', {
    schema: {
      body: {
        type: "object",
        required: [
          'address',
          'CryptoValue',
          'payment_type',
          'PTC_tokens',
          'transHash',
          'USDvalue_of_crypto_purchased',
        ],
        properties: {
          address: { type: "string" },
          CryptoValue: { type: "string" },
          payment_type: { type: "string" },
          PTC_tokens: { type: "string" },
          transHash: { type: "string", minLength: 64 },
          USDvalue_of_crypto_purchased: { type: "string" },
          sale_type: { type: "string" },
          referrer_bonus: { type: "string" },
          referrer_address: { type: "string" },
        }
      }
    }
  }, async (req, reply) => {
    try{
    const {
      address,
      CryptoValue,
      payment_type,
      PTC_tokens,
      USDvalue_of_crypto_purchased,
      transHash,
      sale_type = '',
      referrer_bonus = '0',
      referrer_address = ''
    } = req.body;
  
    console.log('Purchase Data:', req.body);
  
    const insertRows = await fastify.mysql.query(
      `INSERT INTO ico_purchases
        (address, crypto_value, payment_type, ptc_tokens, trans_hash, usd_value_of_crypto, sale_type, status, referrer_bonus, referrer_address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [address, CryptoValue, payment_type, PTC_tokens, transHash, USDvalue_of_crypto_purchased, sale_type, 'success', referrer_bonus, referrer_address]
    );
  
    const users = await fastify.mysql.query('SELECT * FROM users WHERE wallet_address = ?', [address]);
  
    if (users.length > 0) {
      const user = users[0];
  
      if (user.referrer_address && user.referrer_address != process.env.OWNER_WALLET) {
        const refClaimCheck = await fastify.mysql.query(
          `SELECT * FROM referral_claims WHERE referrer_id = ? AND referred_user_id = ?`,
          [user.referrer_address, address]
        );
  
        if (refClaimCheck.length === 0) {
          const referralAmount = (parseFloat(PTC_tokens) * 0.10).toFixed(2);
  
          await fastify.mysql.query(
            `INSERT INTO referral_claims (referrer_id, referred_user_id, amount, status, created_at, updated_at)
             VALUES (?, ?, ?, 'Pending', NOW(), NOW())`,
            [user.referrer_address, address, referralAmount]
          );
  
          console.log(`Referral claim created for ${user.referrer_address} => ${referralAmount} PTC`);
        }
      }
    }
  
    return reply.code(200).send({
      status: true,
      msg: `${PTC_tokens} PTC tokens purchased successfully!!!`,
    });
  }catch(err){
    console.error(err);
    return reply.code(500).send({ status: false, msg: 'Internal Server Error' });
  }
  });
  
  fastify.get('/getUserData', {
    schema: {
      querystring: {
        type: 'object',
        required: ['address'],
        properties: {
          address: { type: 'string' },
        }
      }
    }
  }, async (request, reply) => {
    const { address} = request.query;
    console.log(request.query)
    try {
      const checkData = await fastify.mysql.query('SELECT * FROM users WHERE wallet_address = ?', [address]);
      console.log(checkData,'check data')
      if (checkData.length > 0) {
        const referrals = await fastify.mysql.query('select * from users where referred_by = ?',[checkData[0].PTC_REF_ID]);
        const transactions = await fastify.mysql.query('SELECT * FROM ico_purchases WHERE address = ?', [address]);
        const basictransactions = await fastify.mysql.query('SELECT * FROM ico_purchases WHERE referrer_address = ? AND referrer_bonus > 0', [address]);
        return reply.code(200).send({
          status: true,
          UserData: checkData,
          transactions: transactions,
          referrals:referrals,
          basictransactions:basictransactions
        });
      } else {
        const referralId = generateReferralId();
        await fastify.mysql.query(
          'INSERT INTO users (wallet_address, PTC_REF_ID, referred_by,referrer_address) VALUES (?, ?, ?,?)',
          [address, referralId,'ADMIN',process.env.OWNER_WALLET ?? "0x5FcC2fA3a76599f6e672da59CBDC0a37859CD732"]
        );
        const newUser = await fastify.mysql.query('SELECT * FROM users WHERE wallet_address = ?', [address]);
        return reply.code(200).send({
          status: true,
          msg: "New user data saved",
          UserData: newUser,
          transactions: [],
          referrals:[],
          basictransactions:[]
        });
      }
  
    } catch (err) {
      console.error(err);
      return reply.code(500).send({ status: false, msg: 'Internal Server Error' });
    }
  });


  fastify.get('/getRefferalData', {
    schema: {
      querystring: {
        type: 'object',
        required: ['address'],
        properties: {
          address: { type: 'string' },
          
        }
      }
    }
  }, async (request, reply) => {
    const { address} = request.query;
    console.log(request.query)
    try {
      const checkData = await fastify.mysql.query('SELECT * FROM users WHERE wallet_address = ?', [address]);
      console.log(checkData,'check data')
      if (checkData.length > 0) {
        const referrals = await fastify.mysql.query('select * from users where referred_by = ?',[checkData[0].PTC_REF_ID]);
        const basictransactions = await fastify.mysql.query('SELECT * FROM ico_purchases WHERE address = ?', [address]);
        const transactions = await fastify.mysql.query('SELECT * FROM ico_purchases WHERE referrer_address = ? AND referrer_bonus > 0', [address]);
        return reply.code(200).send({
          status: true,
          UserData: checkData,
          transactions: transactions,
          referrals:referrals,
          basictransactions:basictransactions
        });
      } else {
        const referralId = generateReferralId();
        await fastify.mysql.query(
          'INSERT INTO users (wallet_address, PTC_REF_ID, referred_by,referrer_address) VALUES (?, ?, ?,?)',
          [address, referralId,'ADMIN',process.env.OWNER_WALLET ?? "0x5FcC2fA3a76599f6e672da59CBDC0a37859CD732"]
        );
        const newUser = await fastify.mysql.query('SELECT * FROM users WHERE wallet_address = ?', [address]);
        return reply.code(200).send({
          status: true,
          msg: "New user data saved",
          UserData: newUser,
          transactions: [],
          referrals:[],
          basictransactions:[]
        });
      }
  
    } catch (err) {
      console.error(err);
      return reply.code(500).send({ status: false, msg: 'Internal Server Error' });
    }
  });

  fastify.get('/getTransactionDetails',{
    schema:{
      query:{
        type:"object",
        properties:{
          address:{
            type:"string"
          }
        }
      }
    }
  }, async (request, reply) => {
    try {
      const { address } = request.query || {};

      if (address) {
        const results = await fastify.mysql.query(`
          SELECT * FROM ico_purchases WHERE address = ? ORDER BY created_at DESC
        `,[address]);
        const getReferrals = await fastify.mysql.query(`
          SELECT * FROM referral_claims 
          WHERE referrer_id = ? 
            AND status IN ('Pending', 'Success')
        `, [address]);
        const [referralLink] = await fastify.mysql.query(`
          SELECT * FROM users 
          WHERE wallet_address = ? 
        `, [address]);
        return reply.code(200).send({
          status: true,
          userData: results,
          referralData:getReferrals,
          referralLink:referralLink?.PTC_REF_ID
        });
      }

      const results = await fastify.mysql.query(`
        SELECT * FROM ico_purchases ORDER BY created_at DESC
      `);

      return reply.code(200).send({
        status: true,
        userData: results,
        referralData: [],
        referralLink: null
      });
    } catch (err) {
      console.error(err);
      return reply.code(500).send({ status: false, msg: 'Internal Server Error' });
    }
  });
  
  fastify.get('/getreferralDetails',{
    schema:{
      query:{
        type:"object",
        required:['address'],
        properties:{
          query:{
            type:"string"
          }
        }
      }
    }
  },async(req,res)=>{
    try{
      const getReferrals = await fastify.mysql.query(`
        SELECT * FROM referral_claims 
        WHERE referrer_id = ? 
      `, [req.query.address]);
      const tree = await fastify.mysql.query(`
        SELECT * FROM users 
        WHERE referrer_address = ? 
      `, [req.query.address]);
      const userData = await fastify.mysql.query(`
        SELECT * FROM users 
        WHERE wallet_address = ? 
      `, [req.query.address]);
      return res.code(200).send({
        status: true,
        referralData:getReferrals,
        treeData:tree,
        userData
      });
    } catch (err) {
      console.error(err);
      return res.code(500).send({ status: false, msg: 'Internal Server Error' });
    }
  })
  fastify.post('/stakePTC',{
    schema:{
      body:{
        type:"object",
        required:['address','amount','plan_id','transHash','duration','reward'],
        properties:{
          address:{
            type:"string"
          }
        }
      }
    }
  },async(req,res)=>{
      try {
        const { address, amount, plan_id, transHash, duration, reward } = req.body;
        const checkStaked = await fastify.mysql.query(
            'SELECT * FROM stakes WHERE withdraw_status != ? AND plan_id = ? AND wallet_address = ?',
            ['SUCCESS', plan_id, address]
        );
        if (checkStaked.length > 0) {
            return res.send({
                status: false,
                msg: `Already a Staked User in this Plan`,
            });
        }
        const endTime = addMinutesToCurrentTime(duration);
        const calculaterwards = parseFloat(amount) * parseFloat(reward/100);
        const insertData = await fastify.mysql.query(
            'INSERT INTO stakes (plan_id, wallet_address, amount, stake_hash, rewardfee, stake_time, stake_status, valid_till,rewardAmount) VALUES (?, ?, ?, ?, ?, ?, ?, ?,?)',
            [plan_id, address, amount, transHash, reward, duration, 'SUCCESS', endTime,calculaterwards]
        );
        return res.send({
            status: true,
            msg: 'Stake created successfully',
            data: insertData 
        });
    }catch(err){
      console.error(err);
      return res.code(500).send({ status: false, msg: 'Internal Server Error' });
    }
  })
  function addMinutesToCurrentTime(minutes) {
    const nowUTC = new Date();

  
  const istTime = new Date(nowUTC.getTime() + minutes * 60 * 1000 + 5.5 * 60 * 60 * 1000);

  const yyyy = istTime.getUTCFullYear();
  const mm = String(istTime.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(istTime.getUTCDate()).padStart(2, '0');
  const hh = String(istTime.getUTCHours()).padStart(2, '0');
  const min = String(istTime.getUTCMinutes()).padStart(2, '0');
  const ss = String(istTime.getUTCSeconds()).padStart(2, '0');
  const ms = String(istTime.getUTCMilliseconds()).padStart(3, '0');

  return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}.${ms}`;
  }

  fastify.get('/checkStake',{
    schema:{
      query:{
        type:"object",
        required:['address','plan_id']
      }
    }
  },async(req,res)=>{
    try{
      const{address,plan_id} = req.query;
      const checkStaked = await fastify.mysql.query(
        'SELECT * FROM stakes WHERE withdraw_status != ? AND plan_id = ? AND wallet_address = ?',
        ['SUCCESS', plan_id, address]
    );
    if (checkStaked.length > 0) {
        return res.send({
            status: true,
            staked:true,
            msg: `Already a Staked User in this Plan`,
        });
    }else{
      return res.send({
        status: true,
        staked:false,
        msg: `Already a Staked User in this Plan`,
    });
    }
    }catch(err){
      console.error(err);
      return res.code(500).send({ status: false, msg: 'Internal Server Error' });
    }
  })

  fastify.get('/getStakeHistory',{
    schema:{
      query:{
        type:"object",
        required:['address']
      }
    }
  },async(req,res)=>{
    try{
      const{address} = req.query;
      const checkStaked = await fastify.mysql.query(
        'SELECT * FROM stakes WHERE  wallet_address = ?',
        [address]
    );
        return res.send({
            status: true,
            data:checkStaked,
            msg: `Staked Records fetched`,
        });
    }catch(err){
      console.error(err);
      return res.code(500).send({ status: false, msg: 'Internal Server Error' });
    }
  })

  fastify.post('/updateStake',{
    schema:{
      body:{
        type:"object",
        required:['address','plan_id','transHash','id']
      }
    }
  },async(req,res)=>{
    try{
      console.log(req.body,'stake update')
      const{address,plan_id,transHash,id} = req.body;
      const checkStaked = await fastify.mysql.query(
        'SELECT * FROM stakes WHERE  id = ?',
        [id]
    );
    if(checkStaked.length > 0){
      const updateStakes = await fastify.mysql.query(
        'UPDATE stakes SET  withdraw_hash = ?, withdraw_status = ? WHERE id = ?',
        [transHash, 'SUCCESS', id]
      );
      return res.send({
        status: true,
        data:checkStaked,
        msg: `Staked Withdraw Successfull!!!`,
      });
    }else{
      return res.send({
        status: false,
        msg: `Staked Records Not found`,
    });
    }
       
    }catch(err){
      console.error(err);
      return res.code(500).send({ status: false, msg: 'Internal Server Error' });
    }
  })
  fastify.post('/updateReferralClaims',{
    schema:{
      body:{
        type:"object",
        required:['transHash','id']
      }
    }
  },async(req,res)=>{
    try{
      console.log(req.body,'claim update')
      const{transHash,id} = req.body;
      const checkStaked = await fastify.mysql.query(
        'SELECT * FROM referral_claims WHERE  id = ?',
        [id]
    );
    if(checkStaked.length > 0){
      const updateStakes = await fastify.mysql.query(
        'UPDATE referral_claims SET  transaction_id = ?, status = ? WHERE id = ?',
        [transHash, 'Success', id]
      );
      return res.send({
        status: true,
        data:checkStaked,
        msg: `Claimed  Successfully!!!`,
      });
    }else{
      return res.send({
        status: false,
        msg: `claim Records Not found`,
    });
    }
       
    }catch(err){
      console.error(err);
      return res.code(500).send({ status: false, msg: 'Internal Server Error' });
    }
  })


  };
  