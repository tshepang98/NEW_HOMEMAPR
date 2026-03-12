import Link from "next/link";
import Card  from "@/shared/components/ui/Card";

interface StatCardProps {
  icon:   React.ElementType;
  label:  string;
  value:  string | number;
  sub?:   string;
  href?:  string;
}

export default function StatCard({ icon: Icon, label, value, sub, href }: StatCardProps) {
  const content = (
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs text-gray-400 mb-1">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
      <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
        <Icon size={16} className="text-gray-500" strokeWidth={1.75} />
      </div>
    </div>
  );

  if (href) {
    return (
      <Card hover>
        <Link href={href} className="block">{content}</Link>
      </Card>
    );
  }
  return <Card>{content}</Card>;
}