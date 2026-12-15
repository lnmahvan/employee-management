type EmployeeCardProps = {
  name: string;
  email: string;
};

export default function EmployeeCard({
  name,
  email
}: EmployeeCardProps) {

  return (
    <div>
      <h2>{name}</h2>
      <p>{email}</p>
    </div>
  );
}