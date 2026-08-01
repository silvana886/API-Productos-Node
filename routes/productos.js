const express = require("express");
const router = express.Router();

const Producto = require("../models/Producto");

// Crear un producto
router.post("/", async (req, res) => {
    try {
        const producto = new Producto(req.body);
        await producto.save();
        res.status(201).json(producto);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

// Obtener todos los productos
router.get("/", async (req, res) => {
    try {
        const productos = await Producto.find();
        res.status(200).json(productos);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

// Actualización masiva de stock
router.put("/actualizar-stock", async (req, res) => {
    try {
        const productos = req.body;

        if (!Array.isArray(productos) || productos.length === 0) {
            return res.status(400).json({
                mensaje: "Debe proporcionar una lista de productos válida"
            });
        }

        const operaciones = productos.map((p) => ({
            updateOne: {
                filter: { _id: p.id },
                update: { $set: { cantidad: p.cantidad } }
            }
        }));

        const resultado = await Producto.bulkWrite(operaciones);

        res.status(200).json({
            mensaje: "Stock actualizado correctamente",
            modificados: resultado.modifiedCount
        });
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

// Filtrar por categoría
router.get("/categoria/:categoria", async (req, res) => {
    try {
        const { categoria } = req.params;

        const productos = await Producto.find({
            categoria: { $regex: new RegExp(`^${categoria}$`, "i") }
        });

        res.status(200).json(productos);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

// Filtrar por bajo stock
router.get("/bajo-stock/:cantidad", async (req, res) => {
    try {
        const limite = Number(req.params.cantidad);

        if (isNaN(limite)) {
            return res.status(400).json({
                mensaje: "La cantidad debe ser un número válido"
            });
        }

        const productos = await Producto.find({ cantidad: { $lt: limite } });

        res.status(200).json(productos);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

// Obtener un producto por ID
router.get("/:id", async (req, res) => {
    try {
        const producto = await Producto.findById(req.params.id);

        if (!producto) {
            return res.status(404).json({
                mensaje: "Producto no encontrado"
            });
        }

        res.status(200).json(producto);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

// Actualizar un producto por ID
router.put("/:id", async (req, res) => {
    try {
        const producto = await Producto.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        if (!producto) {
            return res.status(404).json({
                mensaje: "Producto no encontrado"
            });
        }

        res.status(200).json(producto);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

// Eliminar un producto por ID
router.delete("/:id", async (req, res) => {
    try {
        const producto = await Producto.findByIdAndDelete(req.params.id);

        if (!producto) {
            return res.status(404).json({
                mensaje: "Producto no encontrado"
            });
        }

        res.status(200).json({
            mensaje: "Producto eliminado correctamente"
        });
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

module.exports = router;