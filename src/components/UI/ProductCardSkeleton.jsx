function ProductCardSkeleton({ key }) {
  return (
    <div key={key} className="w-full max-w-75 animate-pulse motion-reduce:animate-none">
      <div className="aspect-square rounded-[20px] bg-gray-200" />
      <div className="mt-4 h-4 w-1/4 rounded bg-gray-200" />
      <div className="mt-2 h-5 w-3/4 rounded bg-gray-200" />
      <div className="mt-2 h-4 w-1/3 rounded bg-gray-200" />
      <div className="mt-2 h-7 w-1/2 rounded bg-gray-200" />
    </div>
  );
}
export default ProductCardSkeleton; 