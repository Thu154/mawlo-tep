type Props = React.ImgHTMLAttributes<HTMLImageElement> & { priority?: boolean };

export default function Image({ src, alt, priority: _priority, ...rest }: Props) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={String(src).replace(/^\//, "./")} alt={alt ?? ""} {...rest} />;
}
