const jwt = require('@fastify/jwt');
const path = require('path');
const fs = require('fs');


module.exports = async function (fastify, opts) {
  fastify.register(jwt, { secret: '()@%)!&#!)' });
  fastify.register(require('@fastify/multipart'), {
    limits: { fileSize: 10 * 1024 * 1024 } // 5 MB limit
  });
  fastify.post('/login', {
    schema: {
      body: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string' }
        }
      }
    }
  }, async (req, reply) => {
    try{
    const { email, password } = req.body;
    const allowedAdminEmails = ['admin@ppdf.com', 'admin@demo.com'];
    const normalizedEmail = (email || '').trim().toLowerCase();
    const allowedEmailsNormalized = allowedAdminEmails.map((item) => item.toLowerCase());

    if (!allowedEmailsNormalized.includes(normalizedEmail)) {
      return reply.send({ status: false, msg: 'Invalid Email Provided' });
    }

    if ((password || '').trim() !== 'Demo@123') {
      return reply.send({ status: false, msg: 'Incorrect Password Provided' });
    }

    const token = fastify.jwt.sign({ email: normalizedEmail }, { expiresIn: '30m' });

    return reply.send({
      status: true,
      data: {
        email: normalizedEmail,
        name: 'ADMIN',
        token,
      }
    });
  }catch(err){
    fastify.log.error(err);
  }
  });
fastify.get('/dashboard', async (request, reply) => {
  try {
    // Stats query
    const statsRows = await fastify.mysql.query(`
      SELECT 
        (SELECT COUNT(*) FROM users) AS total_users,
        (SELECT COUNT(*) FROM ico_purchases) AS total_transactions,
        (SELECT COUNT(*) FROM ico_purchases WHERE status = 'success') AS successful_transactions,
        (SELECT COUNT(*) FROM ico_purchases WHERE status = 'failed') AS failed_transactions,
        (SELECT COALESCE(SUM(ptc_tokens), 0) 
        FROM ico_purchases 
        WHERE status = 'success') AS purchased_tokens;`);
    const counts = statsRows[0];

    // Last 5 transactions
    const lastTransactions = await fastify.mysql.query(`
      SELECT 
       * 
      FROM ico_purchases
      ORDER BY created_at DESC
      LIMIT 5;
    `);

    return reply.code(200).send({
      status: true,
      stats: counts,
      lastTransactions: lastTransactions
    });

  } catch (err) {
    console.error('Error in /dashboard:', err);
    return reply.code(500).send({ status: false, msg: 'Internal Server Error' });
  }
});
fastify.get('/users-list', async (request, reply) => {
  try {
    const rows = await fastify.mysql.query(`
      SELECT 
        u.wallet_address,
        COALESCE(SUM(ip.ptc_tokens), 0) AS ptc_tokens_purchased,
        COALESCE(SUM(ip.usd_value_of_crypto), 0) AS total_usd_invested
      FROM users u
      LEFT JOIN ico_purchases ip 
        ON u.wallet_address = ip.address
        AND ip.status = 'success'
      GROUP BY u.wallet_address
      ORDER BY total_usd_invested DESC;
    `);

    return reply.code(200).send({
      status: true,
      users: rows
    });
  } catch (err) {
    console.error('Error in /users-list:', err);
    return reply.code(500).send({
      status: false,
      msg: 'Internal Server Error'
    });
  }
});

fastify.get('/getActiveSales',async(req,res)=>{
  try {
    const results = await fastify.mysql.query(`
      SELECT * from token_sales WHERE status = 'active'
    `);
    return res.code(200).send({
      status: true,
      sales: results
    });
  } catch (err) {
    console.error(err);
    return res.code(500).send({ status: false, msg: 'Internal Server Error' });
  }
})

fastify.post("/saveNewSale",{
  schema: {
    body: {
      type: "object",
      required: ['type', 'name', 'quantity', 'minimum', 'maximum', 'start_at', 'end_at'],
    }
  }
}, async (req, res) => {
  try {
    const { type, name, quantity, minimum, maximum, start_at, end_at } = req.body;

    if (!type || !name || !quantity || !minimum || !maximum || !start_at || !end_at) {
      return res.send({status:false, msg: "All fields are required" });
    }

    const normalizeDateTime = (value) => {
      if (!value || typeof value !== "string") return value;
      // Convert to MySQL DATETIME format: YYYY-MM-DD HH:MM:SS
      if (value.includes('T')) {
        const [datePart, timePart] = value.split('T');
        // Remove the Z and milliseconds, keep only HH:MM:SS
        const cleanTime = timePart.replace('.000Z', '').replace('Z', '');
        return `${datePart} ${cleanTime}`;
      }
      // If it already has space format, ensure it's complete
      if (value.includes(' ')) {
        const [datePart, timePart] = value.split(' ');
        // Ensure time has seconds
        if (timePart.length === 5) {
          return `${datePart} ${timePart}:00`;
        }
        return value;
      }
      return value;
    };

    const startAt = normalizeDateTime(start_at);
    const endAt = normalizeDateTime(end_at);

    await fastify.mysql.query(
      `INSERT INTO token_sales (type, name, token_quantity, minimum_purchase, maximum_purchase, status, start_at, end_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [type, name, quantity, minimum, maximum, 'active', startAt, endAt]
    );
    res.code(200).send({ status: true, msg: "Sale created successfully" });
  } catch (err) {
    console.error("Error creating sale:", err);
    res.send({status:false, msg: "Failed to create sale" });
  }
});

fastify.put("/updateSale/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { type, name, quantity, minimum, maximum, price, start_at, end_at } = req.body || {};

    if (!id) {
      return res.send({ status: false, msg: "Sale id is required" });
    }

    if (!type || !name || !quantity || !minimum || !maximum || !start_at || !end_at) {
      return res.send({ status: false, msg: "All fields are required" });
    }

    const normalizeDateTime = (value) => {
      if (!value || typeof value !== "string") return value;

      const ensureSeconds = (time) => {
        if (!time) return time;
        const cleaned = time.replace('.000Z', '').replace('Z', '');
        if (cleaned.length === 5) {
          return `${cleaned}:00`;
        }
        if (cleaned.length === 8) {
          return cleaned;
        }
        return cleaned;
      };

      if (value.includes('T')) {
        const [datePart, timePart] = value.split('T');
        return `${datePart} ${ensureSeconds(timePart)}`;
      }

      if (value.includes(' ')) {
        const [datePart, timePart] = value.split(' ');
        return `${datePart} ${ensureSeconds(timePart)}`;
      }

      return value;
    };

    const startAt = normalizeDateTime(start_at);
    const endAt = normalizeDateTime(end_at);

    const formatDecimal = (value, decimals) => {
      if (value === null || value === undefined || value === "") return null;
      const num = Number(value);
      if (!Number.isFinite(num)) {
        throw new Error(`Invalid numeric value: ${value}`);
      }
      const factor = Math.pow(10, decimals);
      return (Math.round(num * factor) / factor).toFixed(decimals);
    };

    let formattedPrice = null;
    if (!(price === null || price === undefined || price === "")) {
      formattedPrice = formatDecimal(price, 8);
    }

    const updateResult = await fastify.mysql.query(
      `UPDATE token_sales
         SET type = ?, name = ?, token_quantity = ?, minimum_purchase = ?, maximum_purchase = ?, price = ?, start_at = ?, end_at = ?
       WHERE id = ?`,
      [type, name, quantity, minimum, maximum, formattedPrice, startAt, endAt, id]
    );

    if (!updateResult || updateResult.affectedRows === 0) {
      return res.code(404).send({ status: false, msg: "Sale not found" });
    }

    return res.code(200).send({ status: true, msg: "Sale updated successfully" });
  } catch (err) {
    console.error("Error updating sale:", err);
    return res.code(500).send({ status: false, msg: "Failed to update sale" });
  }
});


  
  fastify.get('/getTransactionDetails', async (request, reply) => {
    try {
      const results = await fastify.mysql.query(`
        SELECT * from ico_purchases
      `);
      return reply.code(200).send({
        status: true,
        userData: results
      });
    } catch (err) {
      console.error(err);
      return reply.code(500).send({ status: false, msg: 'Internal Server Error' });
    }
  });

    fastify.get('/getStakeDetails', async (request, reply) => {
    try {
      const results = await fastify.mysql.query(`
        SELECT * from stakes
      `);
      return reply.code(200).send({
        status: true,
        userData: results
      });
    } catch (err) {
      console.error(err);
      return reply.code(500).send({ status: false, msg: 'Internal Server Error' });
    }
  });

   fastify.get('/getreferralClaimDetails', async (request, reply) => {
    try {
      const results = await fastify.mysql.query(`
        SELECT * from referral_claims
      `);
      return reply.code(200).send({
        status: true,
        userData: results
      });
    } catch (err) {
      console.error(err);
      return reply.code(500).send({ status: false, msg: 'Internal Server Error' });
    }
  });
  
  fastify.get("/settings", async (request, reply) => {
    const rows = await fastify.mysql.query("SELECT * FROM settings LIMIT 1");
    if (rows.length === 0) {
      return reply.send({status:false, msg: "No settings found" });
    }
    return reply.send({status:true,data:rows[0]});
  });
fastify.post("/updatesettings", async (request, reply) => {
  try {
    const data = request.body || {};

    const saveFileFromBase64 = (base64DataUrl, destDir, filenamePrefix) => {
      if (!base64DataUrl || typeof base64DataUrl !== "string") return null;
      const matches = base64DataUrl.match(/^data:([A-Za-z-+/]+);base64,(.+)$/);
      if (!matches) return null;
      const mime = matches[1]; // e.g. image/png
      const b64 = matches[2];
      const ext = mime.split("/")[1] || "bin";
      const filename = `${filenamePrefix}_${Date.now()}.${ext}`;
      const absDir = path.resolve(__dirname, destDir); 
      fs.mkdirSync(absDir, { recursive: true });
      const absPath = path.join(absDir, filename);
      fs.writeFileSync(absPath, Buffer.from(b64, "base64"));
      return `/uploads/${filename}`;
    };

    const rows = await fastify.mysql.query("SELECT * FROM settings LIMIT 1");
    const existing = Array.isArray(rows) && rows.length ? rows[0] : null;

  
    let siteLogoPath;
    if (typeof data.site_logo === "string" && data.site_logo.startsWith("data:")) {
      siteLogoPath = saveFileFromBase64(data.site_logo, "../../public/uploads", "site_logo");
    } else if (typeof data.site_logo === "string" && data.site_logo.length > 0) {
      siteLogoPath = data.site_logo;
    } else {
      siteLogoPath = existing ? existing.site_logo : null;
    }

    let whitepaperPath;
    if (typeof data.whitepaper === "string" && data.whitepaper.startsWith("data:")) {
      whitepaperPath = saveFileFromBase64(data.whitepaper, "../../public/uploads", "whitepaper");
    } else if (typeof data.whitepaper === "string" && data.whitepaper.length > 0) {
      whitepaperPath = data.whitepaper;
    } else {
      whitepaperPath = existing ? existing.whitepaper : null;
    }

    let tokenLogoPath;
    if (typeof data.token_logo === "string" && data.token_logo.startsWith("data:")) {
      tokenLogoPath = saveFileFromBase64(data.token_logo, "../../public/uploads", "token_logo");
    } else if (typeof data.token_logo === "string" && data.token_logo.length > 0) {
      tokenLogoPath = data.token_logo;
    } else {
      tokenLogoPath = existing ? existing.token_logo : null;
    }

    const site_name = data.site_name ?? (existing ? existing.site_name : "");
    const owner_address = data.owner_address ?? (existing ? existing.owner_address : "");
    const referral_level1 = data.referral_level1 ?? (existing ? existing.referral_level1 : 0);
    const referral_level2 = data.referral_level2 ?? (existing ? existing.referral_level2 : 0);
    const referral_level3 = data.referral_level3 ?? (existing ? existing.referral_level3 : 0);
    const kyc_enabled = typeof data.kyc_enabled !== "undefined" ? data.kyc_enabled : (existing ? existing.kyc_enabled : 0);
    const token_name = data.token_name ?? (existing ? existing.token_name : "");
    const token_symbol = data.token_symbol ?? (existing ? existing.token_symbol : "");
    const chain = data.chain ?? (existing ? existing.chain : "");
    const token_decimal = data.token_decimal ?? (existing ? existing.token_decimal : 18);
    const contract_address = data.contract_address ?? (existing ? existing.contract_address : "");
    const crypto_decimal = data.crypto_decimal ?? (existing ? existing.crypto_decimal : 4);
    const fiat_decimal = data.fiat_decimal ?? (existing ? existing.fiat_decimal : 2);

    if (existing) {
      // update existing row (overwrite every column with the computed values)
      await fastify.mysql.query(
        `UPDATE settings SET
          site_name = ?, site_logo = ?, whitepaper = ?, owner_address = ?,
          referral_level1 = ?, referral_level2 = ?, referral_level3 = ?,
          kyc_enabled = ?, token_name = ?, token_symbol = ?, chain = ?, token_decimal = ?,
          contract_address = ?, crypto_decimal = ?, fiat_decimal = ?, token_logo = ?,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?`,
        [
          site_name,
          siteLogoPath,
          whitepaperPath,
          owner_address,
          referral_level1,
          referral_level2,
          referral_level3,
          kyc_enabled,
          token_name,
          token_symbol,
          chain,
          token_decimal,
          contract_address,
          crypto_decimal,
          fiat_decimal,
          tokenLogoPath,
          existing.id,
        ]
      );
    } else {
      // insert first row
      await fastify.mysql.query(
        `INSERT INTO settings
         (site_name, site_logo, whitepaper, owner_address, referral_level1, referral_level2, referral_level3,
          kyc_enabled, token_name, token_symbol, chain, token_decimal, contract_address,
          crypto_decimal, fiat_decimal, token_logo)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          site_name,
          siteLogoPath,
          whitepaperPath,
          owner_address,
          referral_level1,
          referral_level2,
          referral_level3,
          kyc_enabled,
          token_name,
          token_symbol,
          chain,
          token_decimal,
          contract_address,
          crypto_decimal,
          fiat_decimal,
          tokenLogoPath,
        ]
      );
    }

    return reply.send({ status: true, msg: "Settings updated" });
  } catch (err) {
    fastify.log.error("updatesettings error:", err);
    return reply.code(500).send({ status: false, msg: "Error updating settings" });
  }
});
fastify.get("/deleteSale/:id", async (req, reply) => {
  const { id } = req.params;
  try {
    await fastify.mysql.query("DELETE FROM token_sales WHERE id = ?", [id]);
    return reply.code(200).send({ status: true, msg: "Sale deleted successfully" });
  } catch (err) {
    reply.code(500).send({ status: false, msg: "Failed to delete sale" });
  }
});
fastify.route({
  method: "GET",
  url: "/updateTokenPrice",
  schema: {
    querystring: {
      type: "object",
      required: ["price"],
      properties: {
        price: { type: "number" }
      }
    }
  },
  handler: async (req, res) => {
    try {
      const { price } = req.query;

      await fastify.mysql.query(
        "UPDATE token_sales SET price = ? WHERE status = 'active'",
        [price]
      );

      return res.code(200).send({
        status: true,
        msg: "Price Updated"
      });
    } catch (err) {
      fastify.log.error("price update error:", err);
      return res.code(500).send({ status: false, msg: "Error updating price" });
    }
  }
});
fastify.get('/logWithdraw', {
  schema: {
    querystring: {
      type: "object",
      required: ["coin", "amount", "to", "txHash"],
      properties: {
        coin: { type: "string" },
        amount: { type: "string" },
        to: { type: "string" },
        txHash: { type: "string" }
      }
    }
  }
}, async (req, res) => {
  try {
    const { coin, amount, to, txHash } = req.query;

    const result = await fastify.mysql.query(
      'INSERT INTO admin_withdraw (coin, amount, to_address, tx_hash) VALUES (?, ?, ?, ?)',
      [coin, amount, to, txHash]
    );

    return res.code(200).send({ status: true, msg: "Withdraw logged successfully" });
  } catch (err) {
    fastify.log.error("Withdraw log error:", err);
    return res.code(500).send({ status: false, msg: "Failed to log withdraw" });
  }
});

fastify.get('/getTokensAvailable', async (req, res) => {
  try{
    const rows = await fastify.mysql.query("SELECT SUM(ptc_tokens) AS total_tokens FROM ico_purchases WHERE status = 'success'");
    return res.code(200).send({ status: true, data: rows[0] });
  }catch(err){
     fastify.log.error("Withdraw log error:", err);
    return res.code(500).send({ status: false, msg: "Failed to log withdraw" });
  }
})


  
  
  


  fastify.get('/getWithdrawHistory', async (req, res) => {

    try {
     const data =await  fastify.mysql.query(
        'select * from admin_withdraw'
      );
  
      return res.code(200).send({
        status: true,
        data: data
      });
    } catch (err) {
      console.error(err);
      return res.code(500).send({
        status: false,
        msg: "Transaction Failed",
        error: err.message
      });
    }
  });
  fastify.get('/getAllReferralData', async (request, reply) => {
    try {
      const allUsers = await fastify.mysql.query('SELECT * FROM ico_purchases where referrer_bonus > 0');
      return reply.code(200).send({
        status: true,
        data: allUsers,
      });
    } catch (err) {
      console.error(err);
      return reply.code(500).send({ status: false, msg: 'Internal Server Error' });
    }
  });
  
    
  
};
