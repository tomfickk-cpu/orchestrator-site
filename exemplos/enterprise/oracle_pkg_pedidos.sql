-- oracle_pkg_pedidos.sql — artefato de prova do agente `oracle-database`
-- Package PL/SQL com bulk collect, tratamento de exceção e tuning-oriented DML
CREATE OR REPLACE PACKAGE pkg_pedidos AS
    PROCEDURE fechar_pedido (p_pedido_id IN pedidos.pedido_id%TYPE);
    PROCEDURE reprocessar_pendentes (p_limite IN NUMBER DEFAULT 500);
END pkg_pedidos;
/

CREATE OR REPLACE PACKAGE BODY pkg_pedidos AS

    PROCEDURE fechar_pedido (p_pedido_id IN pedidos.pedido_id%TYPE) IS
        v_status pedidos.status%TYPE;
    BEGIN
        SELECT status INTO v_status
          FROM pedidos
         WHERE pedido_id = p_pedido_id
           FOR UPDATE;

        IF v_status <> 'PENDENTE' THEN
            RAISE_APPLICATION_ERROR(-20001, 'Pedido nao esta pendente: ' || v_status);
        END IF;

        UPDATE pedidos
           SET status = 'FECHADO', fechado_em = SYSTIMESTAMP
         WHERE pedido_id = p_pedido_id;
    END fechar_pedido;

    PROCEDURE reprocessar_pendentes (p_limite IN NUMBER DEFAULT 500) IS
        TYPE t_ids IS TABLE OF pedidos.pedido_id%TYPE;
        v_ids t_ids;
    BEGIN
        SELECT pedido_id
          BULK COLLECT INTO v_ids
          FROM pedidos
         WHERE status = 'ERRO'
           AND ROWNUM <= p_limite;

        FORALL i IN 1 .. v_ids.COUNT
            UPDATE pedidos
               SET status = 'PENDENTE'
             WHERE pedido_id = v_ids(i);

        COMMIT;
    END reprocessar_pendentes;

END pkg_pedidos;
/

-- Indice para o acesso mais frequente (status + data)
CREATE INDEX idx_pedidos_status ON pedidos (status, criado_em);
