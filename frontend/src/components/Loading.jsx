/**
 * Loading Component - Loading spinner with optional message
 */
import React from 'react';
import { Loader2 } from 'lucide-react';

const Loading = ({ message = 'Loading...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
      <p className="text-gray-500 text-sm">{message}</p>
    </div>
  );
};

export default Loading;
