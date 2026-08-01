const express = require("express");
const router = express.Router();

const Producto = require("../models/Producto");

// =========================================================================
// RUTAS CRUD BÁSICAS
// =========================================================================

// Crear producto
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

// =========================================================================
// ENDPOINTS DE NEGOCIO (¡Van aquí antes de los endpoints con :id!)
// =========================================================================

// 1. Actualizar el stock de varios productos (PUT /productos/actualizar-stock)
router.put("/actualizar-stock", async (req, res) => {
    try {
        const productos = req.body; // Espera un array: [{ id: "...", cantidad: 10 }]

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

// 2. Obtener productos por categoría (GET /productos/categoria/:categoria)
router.get("/categoria/:categoria", async (req, res) => {
    try {
        const { categoria } = req.params;

        // Búsqueda insensible a mayúsculas y minúsculas
        const productos = await Producto.find({
            categoria: { $regex: new RegExp(`^${categoria}$`, "i") }
        });

        res.status(200).json(productos);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

// 3. Obtener productos con bajo stock (GET /productos/bajo-stock/:cantidad)
router.get("/bajo-stock/:cantidad", async (req, res) => {
    try {
        const limite = Number(req.params.cantidad);

        if (isNaN(limite)) {
            return res.status(400).json({
                mensaje: "La cantidad debe ser un número válido"
            });
        }

        // $lt = Less Than (Menor que)
        const productos = await Producto.find({ cantidad: { $lt: limite } });

        res.status(200).json(productos);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

// =========================================================================
// RUTAS CON PARÁMETRO DINÁMICO :id (Van al final)
// =========================================================================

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

// Actualizar un producto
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

// Eliminar un producto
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