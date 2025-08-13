import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TransferForm from '@/components/TransferForm';
import { useAccountStore } from '@/stores/accountStore';

// Mock store
vi.mock('@/stores/accountStore', () => ({
  useAccountStore: vi.fn(),
}));

describe('TransferForm', () => {
  const mockTransfer = vi.fn();
  
  beforeEach(() => {
    useAccountStore.mockReturnValue({
      transfer: mockTransfer,
    });
  });
  
  afterEach(() => {
    vi.clearAllMocks();
  });
  
  test('form gönderimi store fonksiyonunu çağırır', async () => {
    render(<TransferForm />);
    
    await userEvent.type(screen.getByLabelText('Miktar (TL)'), '500');
    await userEvent.type(screen.getByLabelText('Alıcı IBAN'), 'TR123456');
    await userEvent.click(screen.getByText('Transfer Yap'));
    
    await waitFor(() => {
      expect(mockTransfer).toHaveBeenCalledWith(500, 'TR123456');
    });
  });
  
  test('boş form gönderimi hata gösterir', async () => {
    render(<TransferForm />);
    
    await userEvent.click(screen.getByText('Transfer Yap'));
    
    expect(await screen.findByText('Lütfen tüm alanları doldurun')).toBeVisible();
    expect(mockTransfer).not.toHaveBeenCalled();
  });
  
  test('başarısız transfer hata gösterir', async () => {
    mockTransfer.mockRejectedValueOnce(new Error('Hata'));
    render(<TransferForm />);
    
    await userEvent.type(screen.getByLabelText('Miktar (TL)'), '1500');
    await userEvent.type(screen.getByLabelText('Alıcı IBAN'), 'TR123456');
    await userEvent.click(screen.getByText('Transfer Yap'));
    
    expect(await screen.findByText('Transfer işlemi başarısız oldu')).toBeVisible();
  });
});