import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import DetectionTool from '../components/DetectionTool';

// The backend is mocked: these tests cover the UI only.
vi.mock('axios');
URL.createObjectURL = vi.fn(() => 'blob:preview');
URL.revokeObjectURL = vi.fn();

const leaf = () => new File(['pixels'], 'leaf.png', { type: 'image/png' });
const fileInput = () => document.getElementById('file-upload');
const result = (overrides) => ({
  data: {
    prediction: 'Tomato___Early_blight',
    confidence: '93.10%',
    low_confidence: false,
    details: { severity: 'medium', description: 'Target spots.' },
    ...overrides,
  },
});

async function analyze() {
  const user = userEvent.setup();
  render(<DetectionTool />);
  await user.upload(fileInput(), leaf());
  await user.click(screen.getByRole('button', { name: 'Analyze Image' }));
  return user;
}

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

describe('DetectionTool', () => {
  it('rejects an unsupported file without calling the server', () => {
    render(<DetectionTool />);
    fireEvent.change(fileInput(), {
      target: { files: [new File(['x'], 'notes.txt', { type: 'text/plain' })] },
    });
    expect(screen.getByRole('alert').textContent).toContain('Invalid file type');
    expect(axios.post).not.toHaveBeenCalled();
  });

  it('shows a prediction report', async () => {
    axios.post.mockResolvedValue(result());
    await analyze();
    expect(await screen.findByText('AI Prediction Report')).toBeTruthy();
    expect(screen.getByText('Possible Disease Identified', { exact: false })).toBeTruthy();
    expect(screen.queryByText('Pathogen / Fungal')).toBeNull();
  });

  it('does not report a disease for a healthy leaf', async () => {
    axios.post.mockResolvedValue(result({ prediction: 'Tomato___healthy' }));
    await analyze();
    expect(await screen.findByText('No Disease Detected', { exact: false })).toBeTruthy();
  });

  it('presents low confidence as inconclusive, without treatments', async () => {
    axios.post.mockResolvedValue(result({ confidence: '31.00%', low_confidence: true }));
    await analyze();
    expect(await screen.findByText('Inconclusive result')).toBeTruthy();
    expect(screen.queryByText('Chemical Treatments')).toBeNull();
  });

  it('explains that the model is unavailable and allows a retry', async () => {
    axios.post.mockRejectedValue({ response: { status: 503, data: { code: 'model_unavailable' } } });
    await analyze();
    expect((await screen.findByRole('alert')).textContent).toContain('model is currently unavailable');
    expect(screen.getByRole('button', { name: 'Try Again' })).toBeTruthy();
  });

  it('ignores a response that arrives after a reset', async () => {
    let respond;
    axios.post.mockReturnValue(new Promise((resolve) => { respond = resolve; }));
    const user = await analyze();
    await user.click(screen.getByRole('button', { name: /Upload New Image/ }));
    respond(result());
    await Promise.resolve();
    expect(screen.queryByText('AI Prediction Report')).toBeNull();
    expect(screen.getByRole('button', { name: 'Analyze Image' }).disabled).toBe(true);
  });
});
