-- sqlserver_pedidos.sql — artefato de prova do agente `sqlserver-database`
-- T-SQL: tabela particionada por conceito, procedure com transacao e TRY/CATCH
CREATE TABLE dbo.Pedidos (
    PedidoId     BIGINT IDENTITY(1,1) NOT NULL,
    ClienteId    INT NOT NULL,
    Status       VARCHAR(20) NOT NULL DEFAULT 'PENDENTE',
    CriadoEm     DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    FechadoEm    DATETIME2 NULL,
    CONSTRAINT PK_Pedidos PRIMARY KEY CLUSTERED (PedidoId)
);
GO

CREATE NONCLUSTERED INDEX IX_Pedidos_Status_CriadoEm
    ON dbo.Pedidos (Status, CriadoEm)
    INCLUDE (ClienteId);
GO

CREATE OR ALTER PROCEDURE dbo.usp_FecharPedido
    @PedidoId BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRANSACTION;
    BEGIN TRY
        DECLARE @Status VARCHAR(20);

        SELECT @Status = Status
          FROM dbo.Pedidos WITH (UPDLOCK, HOLDLOCK)
         WHERE PedidoId = @PedidoId;

        IF @Status IS NULL
            THROW 50001, 'Pedido nao encontrado.', 1;

        IF @Status <> 'PENDENTE'
            THROW 50002, 'Pedido nao esta pendente.', 1;

        UPDATE dbo.Pedidos
           SET Status = 'FECHADO', FechadoEm = SYSUTCDATETIME()
         WHERE PedidoId = @PedidoId;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO
