import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { PublicPage, Container, Loading, EmptyState } from "@/components/site/PublicPage";
import { PostItem } from "@/components/site/PostItem";
import { supabase } from "@/lib/portal";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/editais/$id")({
  head: () => seo("Comunicado", "Leia a publicação oficial do Centro Acadêmico de Odontologia."),
  component: Page,
});

function Page() {
  const { id } = Route.useParams();
  const post = useQuery({
    queryKey: ["post", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("posts").select("*").eq("id", id).eq("published", true).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  return (
    <PublicPage>
      <Container className="bg-[#F7F5F0] py-8 sm:py-12">
        <Link to="/editais" className="inline-flex items-center gap-2 text-sm font-semibold text-[#31487A] hover:underline">
          <ArrowLeft className="size-4" /> Todos os editais e comunicados
        </Link>
        {post.isLoading ? <div className="py-10"><Loading /></div> : post.isError ? (
          <div className="mt-8"><EmptyState title="Não foi possível carregar esta publicação" /></div>
        ) : !post.data ? (
          <div className="mt-8"><EmptyState title="Publicação não encontrada ou não está disponível" /></div>
        ) : (
          <article className="mt-6 rounded-md border border-[#1D2643]/10 bg-white px-5 py-3 sm:px-8 sm:py-6">
            <PostItem p={post.data} full />
          </article>
        )}
      </Container>
    </PublicPage>
  );
}
