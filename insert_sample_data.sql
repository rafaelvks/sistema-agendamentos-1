-- insert_sample_data.sql
USE agendamentos_db;

-- Usuarios (senha em texto abaixo só para exemplo; no sistema real armazene hash)
INSERT INTO usuarios (nome, login, senha_hash, tipo) VALUES
('Admin Local', 'admin', '$2y$10$EXAMPLEHASHADMIN', 'admin');

-- Clientes
INSERT INTO clientes (nome, telefone, email) VALUES
('Maria Silva', '+55 11 99999-0001', 'maria@example.com'),
('João Pereira', '+55 11 99999-0002', 'joao@example.com');

-- Serviços
INSERT INTO servicos (nome, duracao_minutos, preco) VALUES
('Corte de cabelo', 45, 30.00),
('Manicure', 50, 25.00),
('Massagem rápida', 30, 40.00);

-- Agendamentos (exemplos)
INSERT INTO agendamentos (cliente_id, servico_id, usuario_id, data, horario, status) VALUES
(1, 1, 1, CURDATE() + INTERVAL 1 DAY, '09:00:00', 'confirmado'),
(2, 2, 1, CURDATE() + INTERVAL 2 DAY, '14:00:00', 'confirmado');
