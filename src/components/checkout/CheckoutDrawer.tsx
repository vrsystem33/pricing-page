import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { useIsMobile } from '@/hooks/use-mobile';
import CheckoutFlow from './CheckoutFlow';
import { useCheckoutContext } from './CheckoutContext';

/** Bottom sheet on mobile, centered dialog on md+. */
export default function CheckoutDrawer() {
  const { t } = useTranslation();
  const { isOpen, closeCheckout } = useCheckoutContext();
  const isMobile = useIsMobile();

  const onOpenChange = (open: boolean) => {
    if (!open) closeCheckout();
  };

  if (isMobile) {
    return (
      <Drawer open={isOpen} onOpenChange={onOpenChange}>
        <DrawerContent className="max-h-[92dvh]">
          <DrawerHeader className="text-left">
            <DrawerTitle className="font-display text-xl">{t('checkout.title')}</DrawerTitle>
            <DrawerDescription>{t('checkout.description')}</DrawerDescription>
          </DrawerHeader>
          {isOpen && <CheckoutFlow />}
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] max-w-lg flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="p-6 pb-4 text-left">
          <DialogTitle className="font-display text-xl">{t('checkout.title')}</DialogTitle>
          <DialogDescription>{t('checkout.description')}</DialogDescription>
        </DialogHeader>
        {isOpen && <CheckoutFlow />}
      </DialogContent>
    </Dialog>
  );
}
