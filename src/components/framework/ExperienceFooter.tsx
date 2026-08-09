import React from 'react';
import { Button } from '@/components/shared/Button';
import { ArrowLeft, ArrowRight, RotateCcw, CheckCircle } from 'lucide-react';

export interface ExperienceFooterProps {
  onBack?: () => void;
  onNext?: () => void;
  onReset?: () => void;
  onSubmit?: () => void;
  canNext?: boolean;
  canBack?: boolean;
  nextText?: string;
  submitText?: string;
  isSubmitting?: boolean;
}

export const ExperienceFooter: React.FC<ExperienceFooterProps> = ({
  onBack,
  onNext,
  onReset,
  onSubmit,
  canNext = true,
  canBack = true,
  nextText = 'Continue',
  submitText = 'Submit Results',
  isSubmitting = false,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: '20px',
        borderTop: '1px solid var(--border-subtle)',
        marginTop: '32px',
        flexWrap: 'wrap',
        gap: '12px',
      }}
    >
      <div>
        {onReset && (
          <Button variant="ghost" size="sm" onClick={onReset} icon={<RotateCcw size={14} />}>
            Reset
          </Button>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {onBack && (
          <Button variant="secondary" onClick={onBack} disabled={!canBack} icon={<ArrowLeft size={16} />}>
            Back
          </Button>
        )}

        {onNext && (
          <Button variant="primary" onClick={onNext} disabled={!canNext}>
            <span>{nextText}</span>
            <ArrowRight size={16} style={{ marginLeft: '6px' }} />
          </Button>
        )}

        {onSubmit && (
          <Button variant="primary" onClick={onSubmit} disabled={isSubmitting} icon={<CheckCircle size={16} />}>
            {isSubmitting ? 'Processing...' : submitText}
          </Button>
        )}
      </div>
    </div>
  );
};
