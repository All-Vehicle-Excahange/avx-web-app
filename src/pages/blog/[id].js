import { useRouter } from "next/router";
import BlogDetails from "@/components/features/Blog/BlogDetails";
import Footer from "@/components/layout/Footer";
import FooterLink from "@/components/layout/FooterLink";
import Layout from "@/components/layout/Layout";
import Navbar from "@/components/layout/Navbar";
import Head from "next/head";
import { MOCK_POSTS } from "@/components/features/Blog/blogData";
import { isBlogAdEligible } from "@/lib/adsenseEligibility";

function findPost(id) {
  if (id === undefined || id === null) return undefined;
  return MOCK_POSTS.find(
    (p) => String(p.id) === String(id) || p.slug === `/blog/${id}` || p.slug === id
  );
}

export function getStaticPaths() {
  return {
    paths: MOCK_POSTS.map((p) => ({ params: { id: p.slug.replace(/^\/blog\//, "") } })),
    fallback: "blocking",
  };
}

export function getStaticProps({ params }) {
  if (!findPost(params?.id)) return { notFound: true };
  return { props: { id: params.id } };
}

function BlogDetailPage({ id: staticId }) {
  const router = useRouter();
  const id = staticId ?? router.query.id;

  // Find post details for head title/description
  const post = findPost(id);
  const pageTitle = post?.seoTitle || (post ? `${post.title} | Reecomm Blog` : "Blog Detail | Reecomm");
  const pageDesc = post?.seoDescription || (post ? post.description : "Read detailed articles and insights from Reecomm.");
  const canonicalUrl = post ? `https://www.reecomm.com${post.slug}` : "https://www.reecomm.com/blog";
  // Prefer expansion; noindex only if a post still fails the substantial-content bar
  const thinPost = Boolean(post) && !isBlogAdEligible(post);

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link key="canonical" rel="canonical" href={canonicalUrl} />
        {thinPost && (
          <meta name="robots" content="noindex, follow" />
        )}

        {/* Dynamic Open Graph Tags */}
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDesc} />
        <meta property="og:image" content={post ? `https://www.reecomm.com${post.image}` : "https://www.reecomm.com/assets/og-blog.jpg"} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="article" />
        <meta property="og:site_name" content="Reecomm" />

      </Head>
      {/* JSON-LD Schemas */}
      {post?.schemas && post.schemas.map((schema, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
      <Navbar scrolled={true} />
      <Layout>
        {id ? (
          <BlogDetails id={id} />
        ) : (
          <div className="min-h-[50vh] flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-fourth border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </Layout>
      <FooterLink />
      <Footer />
    </>
  );
}

export default BlogDetailPage;
