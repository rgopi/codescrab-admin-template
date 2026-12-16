import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { useToast } from '@/components/feedback/Toast';
import { ErrorPage } from './ErrorPage';

export default function Forbidden403Page() {
  const toast = useToast();
  const [asked, setAsked] = useState(false);
  return (
    <ErrorPage
      code="403"
      tone="warning"
      title="You don’t have access to this page"
      message="Your role does not include permission to view it. Ask an administrator to give you access, or switch to an account that has it."
      extra={
        <div className="mt-8 border-t border-border pt-6">
          <Button
            variant="ghost"
            icon={asked ? 'check' : 'mail'}
            disabled={asked}
            onClick={() => {
              setAsked(true);
              toast.success('Request sent', 'Your administrator will get an email.');
            }}
          >
            {asked ? 'Access requested' : 'Request access'}
          </Button>
        </div>
      }
    />
  );
}
