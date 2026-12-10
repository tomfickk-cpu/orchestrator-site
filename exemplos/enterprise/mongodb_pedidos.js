// mongodb_pedidos.js — artefato de prova do agente `mongodb-engineer`
// Schema validation + indices + aggregation pipeline (rodavel via mongosh)

db.createCollection("pedidos", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["cliente_id", "status", "itens", "criado_em"],
      properties: {
        cliente_id: { bsonType: "int" },
        status: { enum: ["PENDENTE", "FECHADO", "ERRO", "CANCELADO"] },
        itens: {
          bsonType: "array",
          items: {
            bsonType: "object",
            required: ["sku", "qtd", "preco"],
            properties: {
              sku: { bsonType: "string" },
              qtd: { bsonType: "int", minimum: 1 },
              preco: { bsonType: "decimal" }
            }
          }
        },
        criado_em: { bsonType: "date" }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});

// Indices pelo padrao de acesso: status+data (fila) e cliente (consulta)
db.pedidos.createIndex({ status: 1, criado_em: -1 });
db.pedidos.createIndex({ cliente_id: 1, criado_em: -1 });

// Aggregation: faturamento por cliente nos ultimos 30 dias
db.pedidos.aggregate([
  { $match: { status: "FECHADO",
              criado_em: { $gte: new Date(Date.now() - 30*24*3600*1000) } } },
  { $unwind: "$itens" },
  { $group: { _id: "$cliente_id",
              total: { $sum: { $multiply: ["$itens.qtd", "$itens.preco"] } },
              pedidos: { $addToSet: "$_id" } } },
  { $project: { total: 1, qtd_pedidos: { $size: "$pedidos" } } },
  { $sort: { total: -1 } }
]);
