import React, { useState } from 'react';
import { api } from '../services/api';
import './CreateCalculationForm.css';

interface CreateCalculationFormProps {
  onCalculationCreated: () => void;
}

export const CreateCalculationForm: React.FC<CreateCalculationFormProps> = ({
  onCalculationCreated,
}) => {
  const [startingNumber, setStartingNumber] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const number = parseFloat(startingNumber);
    if (isNaN(number)) {
      setError('Please enter a valid number');
      return;
    }

    setLoading(true);
    try {
      await api.createStartingNumber(number);
      setStartingNumber('');
      onCalculationCreated();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create starting number');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="create-calculation-form">
      <h3>Create Starting Number</h3>
      <div className="form-group">
        <label htmlFor="starting-number">Starting Number</label>
        <input
          id="starting-number"
          type="number"
          step="any"
          value={startingNumber}
          onChange={(e) => setStartingNumber(e.target.value)}
          placeholder="Enter a number"
          required
        />
      </div>
      {error && <div className="error-message">{error}</div>}
      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? 'Creating...' : 'Create'}
      </button>
    </form>
  );
};
