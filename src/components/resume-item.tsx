interface ResumeItemProps {
  icon: React.ElementType;
  children: React.ReactNode;
}

export function ResumeItem({ icon: Icon, children }: ResumeItemProps) {
  return (
    <div className="flex items-start gap-4">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gray-100 text-gray-900">
        <Icon className="h-6 w-6" strokeWidth={2} />
      </span>
      <p className="w-full font-normal text-gray-600">
        {children}
      </p>
    </div>
  );
}

export default ResumeItem;
