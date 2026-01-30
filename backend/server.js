const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');

const app = express();

app.use(express.json());
app.use(cors());

app.use('/api/auth', authRoutes);
app.use('/api/agent', require('./routes/agentRoutes'));
app.use('/api/warehouse', require('./routes/warehouseRoutes'));
app.use('/api/company', require('./routes/companyRoutes'));

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});