import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { useId, useState, type ComponentProps } from 'react';
import { cn } from '../../../lib/cn';
import { Button } from '../Button';
import { Input } from '../Input';

interface PasswordInputProps extends Omit<ComponentProps<'input'>, 'type'> {
  fieldName: string;
}

/** Campo de contraseña con un control de visibilidad independiente. */
export function PasswordInput({
  fieldName,
  className,
  id,
  disabled,
  ...props
}: PasswordInputProps) {
  const fallbackId = useId();
  const inputId = id ?? fallbackId;
  const [visible, setVisible] = useState(false);
  const VisibilityIcon = visible ? EyeOffIcon : EyeIcon;

  return (
    <div className="relative">
      <Input
        {...props}
        id={inputId}
        type={visible ? 'text' : 'password'}
        disabled={disabled}
        className={cn('pr-12', className)}
      />
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="absolute top-1/2 right-0 -translate-y-1/2 hover:bg-transparent focus-visible:-outline-offset-4"
        aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${fieldName}`}
        aria-controls={inputId}
        disabled={disabled}
        onClick={() => setVisible((current) => !current)}
      >
        <VisibilityIcon aria-hidden="true" />
      </Button>
    </div>
  );
}
