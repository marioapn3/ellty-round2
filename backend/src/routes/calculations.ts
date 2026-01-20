import express, { Response } from 'express';
import { CalculationModel } from '../models/Calculation';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Get all calculations (tree) - public endpoint
router.get('/', async (req, res: Response) => {
  try {
    const calculations = await CalculationModel.findAll();
    res.json(calculations);
  } catch (error: any) {
    console.error('Error fetching calculations:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create starting number - requires authentication
router.post('/start', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { starting_number } = req.body;

    if (typeof starting_number !== 'number') {
      return res.status(400).json({ error: 'Starting number must be a number' });
    }

    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const calculation = await CalculationModel.create({
      user_id: req.userId,
      starting_number
    });

    res.status(201).json(calculation);
  } catch (error: any) {
    console.error('Error creating starting number:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// Add operation to a calculation - requires authentication
router.post('/:id/operation', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { operation, right_operand } = req.body;

    if (!operation || typeof right_operand !== 'number') {
      return res.status(400).json({ error: 'Operation and right_operand are required' });
    }

    if (!['+', '-', '*', '/'].includes(operation)) {
      return res.status(400).json({ error: 'Invalid operation. Must be +, -, *, or /' });
    }

    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const parentId = parseInt(id, 10);
    if (isNaN(parentId)) {
      return res.status(400).json({ error: 'Invalid calculation ID' });
    }

    // Verify parent exists
    const parent = await CalculationModel.findById(parentId);
    if (!parent) {
      return res.status(404).json({ error: 'Parent calculation not found' });
    }

    const calculation = await CalculationModel.create({
      user_id: req.userId,
      parent_id: parentId,
      operation: operation as '+' | '-' | '*' | '/',
      right_operand
    });

    res.status(201).json(calculation);
  } catch (error: any) {
    console.error('Error creating operation:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

export default router;
