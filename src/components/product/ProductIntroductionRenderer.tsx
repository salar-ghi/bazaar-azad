import React from "react";
import type { ProductContentBlock } from "@/types/product";

interface Props {
  blocks?: ProductContentBlock[];
  description?: string;
}

export const ProductIntroductionRenderer: React.FC<Props> = ({ blocks, description }) => {
  const hasBlocks = Boolean(blocks && blocks.length > 0);
  if (!hasBlocks) {
    return description ? (
      <p className="text-gray-700 leading-loose whitespace-pre-line text-xs sm:text-sm">
        {description}
      </p>
    ) : (
      <p className="text-gray-500 text-xs sm:text-sm">
        توضیحاتی برای این محصول ثبت نشده است.
      </p>
    );
  }
  return (
    <div className="space-y-6" dir="rtl">
      {description && (
        <p className="text-gray-600 leading-loose whitespace-pre-line text-xs sm:text-sm border-b border-gray-100 pb-4">
          {description}
        </p>
      )}
      {blocks!.map((block, idx) => {
        const key = block.id ?? `intro-${idx}`;
        switch (block.type) {
          case "heading":
            return (
              <h3
                key={key}
                className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2 pt-2"
              >
                <span className="h-5 w-1 rounded-full bg-primary shrink-0" />
                {block.text}
              </h3>
            );
          case "subheading":
            return (
              <h4 key={key} className="text-sm sm:text-base font-bold text-slate-800">
                {block.text}
              </h4>
            );
          case "image":
            return block.image ? (
              <figure
                key={key}
                className="my-4 overflow-hidden rounded-2xl border border-gray-100 bg-gray-50/60"
              >
                <img
                  src={block.image}
                  alt={block.caption || "تصویر معرفی محصول"}
                  loading="lazy"
                  className="w-full max-h-[520px] object-contain mx-auto"
                />
                {block.caption && (
                  <figcaption className="px-4 py-2.5 text-center text-xs text-gray-500 border-t border-gray-100">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            ) : null;
          case "quote":
            return (
              <blockquote
                key={key}
                className="border-r-4 border-primary bg-primary/5 rounded-xl px-4 py-3 text-xs sm:text-sm text-slate-700 italic leading-relaxed"
              >
                {block.text}
              </blockquote>
            );
          case "callout":
            return (
              <div
                key={key}
                className="rounded-2xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 text-xs sm:text-sm text-amber-950 leading-relaxed"
              >
                {block.text}
              </div>
            );
          case "list": {
            const items = (block.text ?? "")
              .split(/\r?\n/)
              .map((s) => s.replace(/^[-•*]\s*/, "").trim())
              .filter(Boolean);
            return (
              <ul key={key} className="space-y-2 pr-2">
                {items.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-xs sm:text-sm text-gray-700"
                  >
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            );
          }
          case "divider":
            return <hr key={key} className="border-gray-200 my-4" />;
          default:
            return (
              <p
                key={key}
                className="text-gray-700 leading-loose whitespace-pre-line text-xs sm:text-sm"
              >
                {block.text}
              </p>
            );
        }
      })}
    </div>
  );
};

export default ProductIntroductionRenderer;
