import { useState } from 'react';
import { motion } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { FormField } from '@/types/certificate';
import { Send, Calendar } from 'lucide-react';

interface FormInputProps {
  field: FormField;
  onSubmit: (value: string) => void;
  disabled?: boolean;
}

const FormInput = ({ field, onSubmit, disabled }: FormInputProps) => {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!value.trim()) {
      setError('This field is required');
      return;
    }

    if (field.validation) {
      const validationError = field.validation(value);
      if (validationError) {
        setError(validationError);
        return;
      }
    }

    setError(null);
    onSubmit(value.trim());
    setValue('');
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      onSubmit={handleSubmit}
      className="flex flex-col gap-2"
    >
      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
        {field.label}
      </label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Input
            type={field.type}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError(null);
            }}
            placeholder={field.placeholder}
            disabled={disabled}
            className={`pr-10 h-12 text-base border-2 transition-all focus:ring-2 focus:ring-primary/20 ${
              error ? 'border-destructive' : 'border-border focus:border-primary'
            }`}
          />
          {field.type === 'date' && (
            <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
          )}
        </div>
        <Button
          type="submit"
          disabled={disabled || !value.trim()}
          className="h-12 px-6 gradient-primary hover:opacity-90 transition-opacity"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
      {error && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xs text-destructive"
        >
          {error}
        </motion.p>
      )}
    </motion.form>
  );
};

export default FormInput;
