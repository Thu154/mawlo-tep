import { go, hash, set, useStore, type Locale } from "./store";

type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; locale?: Locale; scroll?: boolean; prefetch?: boolean };

export function Link({ href, locale, scroll: _scroll, prefetch: _prefetch, onClick, ...rest }: Props) {
  return (
    <a
      {...rest} href={hash(href)}
      onClick={(event) => {
        event.preventDefault();
        onClick?.(event);
        if (locale) set({ locale });
        go(href);
      }}
    />
  );
}
export const usePathname = () => useStore().path;
