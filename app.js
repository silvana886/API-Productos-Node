const express = require("express");
const conectarDB = require("./config/db");
const productoRoutes = require("./routes/productos");

const app = express();
const port = 3000;


conectarDB();


app.use(express.json());
app.use("/productos", productoRoutes);
app.get("/", (req, res) => {
    res.send("Bienvenido a la API de inventario de stock");
});

app.listen(port, () => {
    console.log(`Servidor escuchando en http://localhost:${port}`);
});