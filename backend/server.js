import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

// Configurações básicas
app.use(express.json());
app.use(cors({ origin: 'http://localhost:4200' }));

// 1. Conexão com o MongoDB usando a variável do .env
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Conectado ao MongoDB'))
  .catch(err => console.error('Erro ao conectar ao MongoDB:', err));

// ==========================================
// 2. SCHEMA E ROTAS DE TRANSAÇÕES FINANCEIRAS
// ==========================================
const transacaoSchema = new mongoose.Schema({
  descricao: { type: String, required: true },
  valor: { type: Number, required: true },
  tipo: { type: String, enum: ['receita', 'despesa'], required: true },
  categoria: { type: String, required: true },
  data: { type: String, required: true }
});

const Transacao = mongoose.model('Transacao', transacaoSchema);

// Rota GET: Listar todas as transações
app.get('/transacoes', async (req, res) => {
  try {
    const dados = await Transacao.find();
    res.json(dados);
  } catch (e) {
    res.status(500).json({ erro: e.message });
  }
});

// Rota POST: Criar uma nova transação
app.post('/transacoes', async (req, res) => {
  try {
    const nova = new Transacao(req.body);
    await nova.save();
    res.status(201).json(nova);
  } catch (e) {
    res.status(400).json({ erro: e.message });
  }
});

// Rota DELETE: Excluir transação por ID
app.delete('/transacoes/:id', async (req, res) => {
  try {
    await Transacao.findByIdAndDelete(req.params.id);
    res.json({ mensagem: 'Excluído com sucesso' });
  } catch (e) {
    res.status(500).json({ erro: e.message });
  }
});

// ==========================================
// 3. INICIALIZAÇÃO DO SERVIDOR
// ==========================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});