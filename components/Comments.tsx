import { cn } from "@/lib/utils";
import { useIsThreadActive } from "@liveblocks/react-lexical";
import { Composer, Thread } from "@liveblocks/react-ui";
import { useThreads } from "@liveblocks/react/suspense";

const ThreadWrapper = ({
  thread,
  canComment,
}: ThreadWrapperProps & { canComment: boolean }) => {
  const isActive = useIsThreadActive(thread.id);

  return (
    <Thread
      thread={thread}
      showComposer={canComment ? "collapsed" : false}
      showResolveAction={canComment}
      showReactions={canComment}
      showActions={canComment ? "hover" : false}
      data-state={isActive ? "active" : null}
      className={cn(
        "comment-thread border",
        isActive && "!border-blue-500 shadow-md",
        thread.resolved && "opacity-40"
      )}
    />
  );
};

const Comments = ({ canComment }: { canComment: boolean }) => {
  const { threads } = useThreads();

  return (
    <section aria-labelledby="comments-heading" className="comments-container">
      <div className="w-full max-w-[800px] lg:w-[350px]">
        <h2 id="comments-heading" className="text-base font-semibold text-white">
          Comments
        </h2>
        <p className="mt-1 text-sm text-blue-100/70">
          {canComment
            ? "Select text in the document to comment on it, or leave a general comment below."
            : threads.length > 0
              ? "Only editors can add comments."
              : "No comments yet. Only editors can add comments."}
        </p>
      </div>

      {canComment && <Composer className="comment-composer" />}

      {threads.map((thread) => (
        <ThreadWrapper key={thread.id} thread={thread} canComment={canComment} />
      ))}
    </section>
  );
};

export default Comments;
