import { useAccountStore } from '@/stores/accountStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState } from 'react';

export default function TransferForm() {
    const [amount, setAmount] = useState('');
    const [iban, setIban] = useState('');
    const [error, setError] = useState('');
    const transfer = useAccountStore(state => state.transfer);
    const balance = useAccountStore(state => state.balance);
    console.log(balance)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!amount || !iban) {
            setError('Lütfen tüm alanları doldurun');
            return;
        }

        try {
            await transfer(Number(amount), iban);
            setAmount('');
            setIban('');
        } catch (err) {
            setError('Transfer işlemi başarısız oldu');
        }
    };


    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <Label htmlFor="amount">Miktar (TL)</Label>
                <Input
                    id="amount"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="1000"
                />
            </div>

            <div>
                <Label htmlFor="iban">Alıcı IBAN</Label>
                <Input
                    id="iban"
                    value={iban}
                    onChange={(e) => setIban(e.target.value)}
                    placeholder="TR00 0000 0000 0000"
                />
            </div>

            {error && <div className="text-red-500 text-sm">{error}</div>}

            <Button type="submit" className="w-full">
                Transfer Yap
            </Button>
        </form>
    );
}