import brasao from "@/assets/brasao-ca-odontologia.png.asset.json";

export function Brasao({ className, priority }: { className?: string; priority?: boolean }) {
  return (
    <img
      src={brasao.url}
      alt="Brasão do Centro Acadêmico de Odontologia – AFYA UNIGRANRIO"
      className={className}
      width={800}
      height={800}
      loading={priority ? "eager" : "lazy"}
      {...(priority ? { fetchPriority: "high" as const } : {})}
    />
  );
}
