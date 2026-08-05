// backend/routes.js
const express = require('express');
const { PantryItem, ShoppingItem, sequelize } = require('./models');

const router = express.Router();

/** PANTRY ROUTES **/

// Get all inventory
router.get('/inventory', async (req, res) => {
  try {
    const items = await PantryItem.findAll();
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar inventário.' });
  }
});

// Add or update item in inventory
router.post('/inventory', async (req, res) => {
  try {
    const item = await PantryItem.create(req.body);
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao adicionar item.' });
  }
});

// Update item (for editing and quantity updates)
router.put('/inventory/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await PantryItem.update(req.body, { where: { id } });
    const updated = await PantryItem.findByPk(id);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar item.' });
  }
});

// Delete item
router.delete('/inventory/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await PantryItem.destroy({ where: { id } });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Erro ao excluir item.' });
  }
});

/** SHOPPING LIST ROUTES **/

// Get shopping list
router.get('/shopping-list', async (req, res) => {
  try {
    const list = await ShoppingItem.findAll({ where: { bought: false } });
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar lista de compras.' });
  }
});

// Sync shopping list: Auto-add items below minQuantity
router.post('/shopping-list/auto-generate', async (req, res) => {
  try {
    const lowStockItems = await PantryItem.findAll();
    const itemsToBuy = lowStockItems.filter(item => item.quantity <= item.minQuantity);
    
    for (const item of itemsToBuy) {
      const exists = await ShoppingItem.findOne({ where: { name: item.name, bought: false } });
      if (!exists) {
        await ShoppingItem.create({ name: item.name, quantity: item.minQuantity * 2 });
      }
    }
    
    const newList = await ShoppingItem.findAll({ where: { bought: false } });
    res.json(newList);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao gerar lista automática.' });
  }
});

// Complete Purchase: Mark item as bought and update Pantry quantity
router.post('/shopping-list/buy/:id', async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    const shopItem = await ShoppingItem.findByPk(id);
    
    if (!shopItem) {
      return res.status(404).json({ error: 'Item não encontrado na lista.' });
    }

    // Mark as bought
    shopItem.bought = true;
    await shopItem.save({ transaction: t });

    // Find and update PantryItem
    const pantryItem = await PantryItem.findOne({ where: { name: shopItem.name } });
    if (pantryItem) {
      pantryItem.quantity += shopItem.quantity;
      await pantryItem.save({ transaction: t });
    }

    await t.commit();
    res.json({ success: true, updatedPantry: !!pantryItem });
  } catch (error) {
    await t.rollback();
    res.status(500).json({ error: 'Erro ao concluir compra.' });
  }
});

module.exports = router;
