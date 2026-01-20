import React, { useState } from 'react';
import { CalculationNode } from './CalculationNode';
import './CalculationTree.css';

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

interface CalculationTreeProps {
  calculations: Calculation[];
  onOperationAdded: () => void;
  isAuthenticated: boolean;
}

export const CalculationTree: React.FC<CalculationTreeProps> = ({
  calculations,
  onOperationAdded,
  isAuthenticated,
}) => {
  return (
    <div className="calculation-tree">
      {calculations.map((calc) => (
        <CalculationNode
          key={calc.id}
          calculation={calc}
          onOperationAdded={onOperationAdded}
          isAuthenticated={isAuthenticated}
        />
      ))}
    </div>
  );
};
