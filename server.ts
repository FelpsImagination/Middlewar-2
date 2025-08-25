import express, { Request, Response, NextFunction } from 'express';
import { IUser } from './interfaces';
import { loggingMiddleware } from './middlewares/loggingMiddleware';
import { errorHandler } from './middlewares/errorHandler';
import { AppError, NotFoundError, ValidationError } from './errors';

const app = express();
const port = 3000;

// Middlewares
app.use(express.json());
app.use(loggingMiddleware);

// Banco de dados em memória
let users: IUser[] = [
  { id: 1, name: "João Silva", email: "joao@email.com", isActive: true },
  { id: 2, name: "Maria Souza", email: "maria@email.com", isActive: false },
];

// Rotas (ATUALIZADAS COM ERROS)
app.get('/users', (req: Request, res: Response) => {
  res.json(users);
});

app.get('/users/:id', (req: Request, res: Response, next: NextFunction) => {
  const id = parseInt(req.params.id);
  
  if (isNaN(id)) {
    return next(new ValidationError('ID deve ser um número'));
  }

  const user = users.find(u => u.id === id);
  if (!user) {
    return next(new NotFoundError('Usuário não encontrado'));
  }
  
  res.json(user);
});

app.post('/users', (req: Request, res: Response, next: NextFunction) => {
  const { id, name, email, isActive } = req.body;
  
  if (!id || !name || !email || isActive === undefined) {
    return next(new ValidationError('Todos os campos são obrigatórios'));
  }

  if (typeof id !== 'number' || typeof name !== 'string' || 
      typeof email !== 'string' || typeof isActive !== 'boolean') {
    return next(new ValidationError('Tipos de dados inválidos'));
  }

  if (users.some(u => u.id === id)) {
    return next(new AppError('ID já existe', 409));
  }

  const newUser: IUser = { id, name, email, isActive };
  users.push(newUser);
  res.status(201).json(newUser);
});

// Rota de teste para erro inesperado
app.get('/error-test', (req: Request, res: Response, next: NextFunction) => {
  throw new Error('Erro inesperado de teste!');
});

// Rota para 404
app.use('*', (req: Request, res: Response, next: NextFunction) => {
  next(new NotFoundError('Rota não encontrada'));
});

// MIDDLEWARE DE ERROS DEVE SER O ÚLTIMO!
app.use(errorHandler);

// Iniciar servidor
app.listen(port, () => {
  console.log(`🚀 API rodando na porta ${port}`);
  console.log(`📝 Logs serão exibidos abaixo para cada requisição:`);
  console.log(`🚨 Error Handler pronto para capturar erros!`);
});
