import { Identity } from '@dfinity/agent';
import { toast } from 'sonner';

export function requireSignIn(identity: Identity | null | undefined): boolean {
  if (!identity) {
    toast.error('Please sign in to continue');
    return false;
  }
  return true;
}
