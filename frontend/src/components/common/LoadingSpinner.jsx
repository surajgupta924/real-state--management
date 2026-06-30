const LoadingSpinner = ({ size = 'md' }) => {
  const sizes = { sm: 'h-6 w-6', md: 'h-10 w-10', lg: 'h-14 w-14' };
  return (
    <div className="flex items-center justify-center py-12">
      <div className={`${sizes[size]} animate-spin rounded-full border-4 border-primary-600 border-t-transparent`} />
    </div>
  );
};

export default LoadingSpinner;
