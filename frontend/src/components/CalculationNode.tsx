import React, { useState } from 'react';
import { api } from '../services/api';
import './CalculationNode.css';

interface Calculation {
  id: number;
  user_id: number;
  parent_id: number | null;
  starting_number: number | null;
  operation: '+' | '-' | '*' | '/' | null;
  right_operand: number | null;
  result: number;
  created_at: string;
  username: string;
  parent_result?: number | null;
  children?: Calculation[];
}

interface CalculationNodeProps {
  calculation: Calculation;
  onOperationAdded: () => void;
  isAuthenticated: boolean;
  level?: number;
}

export const CalculationNode: React.FC<CalculationNodeProps> = ({
  calculation,
  onOperationAdded,
  isAuthenticated,
  level = 0,
}) => {
  const [showOperationForm, setShowOperationForm] = useState(false);
  const [operation, setOperation] = useState<'+' | '-' | '*' | '/' | ''>('');
  const [rightOperand, setRightOperand] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const formatNumber = (num: number) => {
    return num % 1 === 0 ? num.toString() : num.toFixed(2);
  };

  const getOperationSymbol = (op: string) => {
    switch (op) {
      case '+': return '+';
      case '-': return '−';
      case '*': return '×';
      case '/': return '÷';
      default: return op;
    }
  };

  const handleOperationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!operation) {
      setError('Please select an operation');
      return;
    }

    const operand = parseFloat(rightOperand);
    if (isNaN(operand)) {
      setError('Please enter a valid number');
      return;
    }

    setLoading(true);
    try {
      await api.addOperation(calculation.id, operation, operand);
      setOperation('');
      setRightOperand('');
      setShowOperationForm(false);
      onOperationAdded();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to add operation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="calculation-node" style={{ marginLeft: `${level * 30}px` }}>
      <div className="calculation-card">
        <div className="calculation-content">
          <div className="calculation-expression">
            {calculation.starting_number !== null ? (
              <>
                <span className="starting-number">{formatNumber(calculation.starting_number)}</span>
                {' = '}
                <span className="result">{formatNumber(calculation.result)}</span>
              </>
            ) : (
              <span className="operation-expression">
                <span className="parent-result">{formatNumber(calculation.parent_result!)}</span>
                {' '}
                <span className="operation-symbol">{getOperationSymbol(calculation.operation!)}</span>
                {' '}
                {formatNumber(calculation.right_operand!)}
                {' = '}
                <span className="result">{formatNumber(calculation.result)}</span>
              </span>
            )}
          </div>
          <div className="calculation-meta">
            <span className="username">@{calculation.username}</span>
            <span className="timestamp">
              {new Date(calculation.created_at).toLocaleString()}
            </span>
          </div>
        </div>

        {isAuthenticated && (
          <div className="calculation-actions">
            {!showOperationForm ? (
              <button
                onClick={() => setShowOperationForm(true)}
                className="btn btn-small btn-primary"
              >
                Add Operation
              </button>
            ) : (
              <form onSubmit={handleOperationSubmit} className="operation-form">
                <div className="operation-inputs">
                  <select
                    value={operation}
                    onChange={(e) => setOperation(e.target.value as '+' | '-' | '*' | '/' | '')}
                    className="operation-select"
                    required
                  >
                    <option value="">Select operation</option>
                    <option value="+">+</option>
                    <option value="-">−</option>
                    <option value="*">×</option>
                    <option value="/">÷</option>
                  </select>
                  <input
                    type="number"
                    step="any"
                    value={rightOperand}
                    onChange={(e) => setRightOperand(e.target.value)}
                    placeholder="Number"
                    className="operand-input"
                    required
                  />
                </div>
                {error && <div className="error-message">{error}</div>}
                <div className="operation-buttons">
                  <button type="submit" className="btn btn-small btn-primary" disabled={loading}>
                    {loading ? 'Adding...' : 'Add'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowOperationForm(false);
                      setError('');
                      setOperation('');
                      setRightOperand('');
                    }}
                    className="btn btn-small btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>

      {calculation.children && calculation.children.length > 0 && (
        <div className="calculation-children">
          {calculation.children.map((child) => (
            <CalculationNode
              key={child.id}
              calculation={child}
              onOperationAdded={onOperationAdded}
              isAuthenticated={isAuthenticated}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};
