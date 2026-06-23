import React from 'react';
import { X, Copy, Share2, MessageCircle, Send, Check } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useWishlistStore } from '@/store/wishlistStore';
import { useToast } from '@/hooks/use-toast';
import { toImageSrc } from '@/lib/base64';

interface WishlistShareModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const WishlistShareModal = ({ isOpen, onClose }: WishlistShareModalProps) => {
  const [copied, setCopied] = React.useState(false);
  const { items, getShareableLink, getShareableText } = useWishlistStore();
  const { toast } = useToast();

  const shareableLink = getShareableLink();
  const shareableText = getShareableText();

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareableLink);
      setCopied(true);
      toast({
        title: "لینک کپی شد",
        description: "لینک اشتراک‌گذاری در کلیپ‌بورد کپی شد",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(shareableText);
      toast({
        title: "متن کپی شد",
        description: "متن کامل در کلیپ‌بورد کپی شد",
      });
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  const handleShareNative = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'لیست علاقه‌مندی‌های من',
          text: shareableText,
          url: shareableLink,
        });
      }
    } catch (error) {
      console.error('Share failed:', error);
    }
  };

  const handleShareWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(shareableText)}`;
    window.open(url, '_blank');
  };

  const handleShareTelegram = () => {
    const url = `https://t.me/share/url?url=${encodeURIComponent(shareableLink)}&text=${encodeURIComponent('لیست علاقه‌مندی‌های من')}`;
    window.open(url, '_blank');
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md p-0 overflow-hidden bg-white dark:bg-slate-900 rounded-3xl border-0 shadow-2xl">
        <DialogTitle className="sr-only">اشتراک‌گذاری لیست علاقه‌مندی‌ها</DialogTitle>
        
        {/* Header */}
        <div className="relative p-6 pb-4 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-b from-cyan-50 to-white dark:from-cyan-900/20 dark:to-slate-900">
          <button
            onClick={onClose}
            className="absolute top-4 left-4 w-8 h-8 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center shadow hover:scale-110 transition-transform"
          >
            <X className="w-4 h-4" />
          </button>
          
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-2xl flex items-center justify-center">
              <Share2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                اشتراک‌گذاری لیست
              </h2>
              <p className="text-sm text-slate-500">
                {items.length} محصول در لیست علاقه‌مندی‌ها
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Products Preview */}
          <div className="flex items-center gap-2 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
            <div className="flex -space-x-3 rtl:space-x-reverse">
              {items.slice(0, 4).map((item, index) => (
                <div
                  key={item.id}
                  className="w-12 h-12 rounded-xl border-2 border-white dark:border-slate-900 overflow-hidden shadow-sm"
                  style={{ zIndex: 4 - index }}
                >
                  <img
                    src={toImageSrc(item.image)}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
              {items.length > 4 && (
                <div className="w-12 h-12 rounded-xl border-2 border-white dark:border-slate-900 bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-sm font-bold">
                  +{items.length - 4}
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-slate-600 dark:text-slate-300 truncate">
                {items.map(i => i.name).slice(0, 2).join('، ')}
                {items.length > 2 && ` و ${items.length - 2} محصول دیگر`}
              </p>
            </div>
          </div>

          {/* Share Link */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
              لینک اشتراک‌گذاری
            </label>
            <div className="flex gap-2">
              <div className="flex-1 px-4 py-3 bg-slate-100 dark:bg-slate-800 rounded-xl text-sm text-slate-600 dark:text-slate-400 truncate direction-ltr">
                {shareableLink}
              </div>
              <Button
                onClick={handleCopyLink}
                variant="outline"
                className="px-4 rounded-xl"
              >
                {copied ? (
                  <Check className="w-5 h-5 text-green-500" />
                ) : (
                  <Copy className="w-5 h-5" />
                )}
              </Button>
            </div>
          </div>

          {/* Share Buttons */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
              اشتراک‌گذاری در
            </label>
            <div className="grid grid-cols-2 gap-3">
              <Button
                onClick={handleShareWhatsApp}
                variant="outline"
                className="h-14 rounded-xl border-green-200 dark:border-green-800 hover:bg-green-50 dark:hover:bg-green-900/20"
              >
                <MessageCircle className="w-5 h-5 ml-2 text-green-500" />
                واتساپ
              </Button>
              <Button
                onClick={handleShareTelegram}
                variant="outline"
                className="h-14 rounded-xl border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20"
              >
                <Send className="w-5 h-5 ml-2 text-blue-500" />
                تلگرام
              </Button>
            </div>
            
            {navigator.share && (
              <Button
                onClick={handleShareNative}
                className="w-full h-14 rounded-xl bg-gradient-to-l from-slate-900 to-slate-800 dark:from-white dark:to-slate-100 text-white dark:text-slate-900 font-bold"
              >
                <Share2 className="w-5 h-5 ml-2" />
                اشتراک‌گذاری بیشتر
              </Button>
            )}
          </div>

          {/* Copy Full Text */}
          <Button
            onClick={handleCopyText}
            variant="ghost"
            className="w-full h-12 rounded-xl text-slate-600 dark:text-slate-400"
          >
            <Copy className="w-4 h-4 ml-2" />
            کپی متن کامل لیست
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default WishlistShareModal;
