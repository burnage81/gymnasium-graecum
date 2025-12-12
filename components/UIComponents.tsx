import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false, 
  className = '', 
  ...props 
}) => {
  const baseStyles = "px-6 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-sm active:scale-95";
  
  const variants = {
    primary: "bg-greek-primary text-white hover:bg-greek-secondary border border-transparent",
    secondary: "bg-greek-paper text-greek-primary border-2 border-greek-primary hover:bg-stone-100",
    outline: "bg-transparent text-greek-accent border border-gray-300 hover:border-greek-primary hover:text-greek-primary"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className} disabled:opacity-50 disabled:cursor-not-allowed`}
      {...props}
    >
      {children}
    </button>
  );
};

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-white rounded-xl shadow-md border border-stone-200 overflow-hidden ${className}`}>
    {children}
  </div>
);

export const LoadingSpinner: React.FC<{ text?: string }> = ({ text = "Caricamento..." }) => (
  <div className="flex flex-col items-center justify-center py-12 space-y-4">
    <div className="w-12 h-12 border-4 border-greek-primary border-t-transparent rounded-full animate-spin"></div>
    <p className="text-greek-secondary font-serif italic text-lg">{text}</p>
  </div>
);

export const Badge: React.FC<{ children: React.ReactNode; color?: 'blue' | 'green' | 'red' | 'amber' }> = ({ children, color = 'amber' }) => {
  const colors = {
    blue: 'bg-blue-100 text-blue-800',
    green: 'bg-green-100 text-green-800',
    red: 'bg-red-100 text-red-800',
    amber: 'bg-amber-100 text-amber-800',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[color]}`}>
      {children}
    </span>
  );
};