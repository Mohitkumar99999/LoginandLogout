const express = require('express');
const app = express();

require('dotenv').config();
require('./Models/db');

const AuthRouter = require('./Router/AuthRouter');
const ProductRouter = require('./Router/ProductRouter');

const PORT = process.env.PORT || 8080;

app.use(express.json());

app.use('/auth', AuthRouter);
app.use('/products', ProductRouter);

app.listen(PORT, () => {
    console.log(`Server is running on ${PORT}`);
});




