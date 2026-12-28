import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import DiseaseEncyclopedia from '../components/DiseaseEncyclopedia';
import { getErrorMessage } from '../apiErrors';

vi.mock('axios');

const entries = [
  { id: 'a', name: 'Apple Scab', category: 'Fungal', severity: 'high' },
  { id: 'b', name: 'Mosaic Virus', category: 'Viral', severity: 'low' },
];

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

describe('DiseaseEncyclopedia', () => {
  it('searches and filters entries', async () => {
    axios.get.mockResolvedValue({ data: entries });
    const user = userEvent.setup();
    render(<DiseaseEncyclopedia />);
    await screen.findByText('Showing 2 of 2 diseases');

    await user.type(screen.getByRole('textbox'), 'scab');
    expect(screen.getByText('Showing 1 of 2 diseases')).toBeTruthy();

    await user.clear(screen.getByRole('textbox'));
    await user.selectOptions(screen.getByRole('combobox'), 'Viral');
    expect(screen.queryByText('Apple Scab')).toBeNull();
    expect(screen.getByText('Mosaic Virus')).toBeTruthy();
  });

  it('offers a retry when the server cannot be reached', async () => {
    axios.get.mockRejectedValueOnce(new Error('offline')).mockResolvedValue({ data: entries });
    const user = userEvent.setup();
    render(<DiseaseEncyclopedia />);
    await user.click(await screen.findByRole('button', { name: 'Try Again' }));
    expect(await screen.findByText('Apple Scab')).toBeTruthy();
  });
});

describe('getErrorMessage', () => {
  it('never shows raw server text that lacks an error code', () => {
    const message = getErrorMessage({ response: { status: 500, data: { error: 'Traceback /srv' } } });
    expect(message).not.toContain('Traceback');
  });
});
