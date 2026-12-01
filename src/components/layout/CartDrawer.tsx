import React, { lazy, Suspense, useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useBasketStore } from '@/store/basketStore';

const loadCartDrawerContent = () => import('./CartDrawerContent');
const CartDrawerContent = lazy(loadCartDrawerContent);

/**
 * Lightweight cart trigger button in Navbar.
 * Defers loading the Sheet + ScrollArea drawer bundle until hover/click.
 */
const CartDrawer = () => {
  const [open, setOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const itemsCount = useBasketStore((state) =>
    state.items.reduce((count, item) => count + item.quantity, 0),
  );

  const handleOpen = () => {
    setHasOpened(true);
    setOpen(true);
    void useBasketStore.getState().hydrateBasket();
  };

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="سبد خرید"
        className="relative"
        onMouseEnter={() => void loadCartDrawerContent()}
        onClick={handleOpen}
      >
        <ShoppingCart className="h-5 w-5" />
        {itemsCount > 0 && (
          <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center bg-gradient-to-r from-rose-500 to-pink-500 text-white text-xs font-bold rounded-full animate-pulse">
            {itemsCount}
          </Badge>
        )}
      </Button>

      {hasOpened && (
        <Suspense fallback={null}>
          <CartDrawerContent open={open} onOpenChange={setOpen} />
        </Suspense>
      )}
    </>
  );
};

export default CartDrawer;
