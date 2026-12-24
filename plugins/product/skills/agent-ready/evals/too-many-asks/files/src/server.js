import express from 'express';
import { charge } from './payments/charge.js';
const app = express();
app.post('/checkout', async (req, res) => res.json(await charge(req.body)));
app.listen(3000);
