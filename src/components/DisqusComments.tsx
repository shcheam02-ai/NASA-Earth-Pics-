import React, { useState } from 'react';
import { DiscussionEmbed, CommentCount } from 'disqus-react';

export interface ArticleInfo {
  id: string;
  title: string;
  url: string;
}

interface DisqusCommentsProps {
  article: ArticleInfo;
  shortname?: string;
  language?: string;
}

export const DisqusComments: React.FC<DisqusCommentsProps> = ({
  article,
  shortname = 'nasa-earth-command-test',
  language = 'zh_TW',
}) => {
  const [hasError, setHasError] = useState(false);

  const disqusConfig = {
    url: article.url,
    identifier: article.id,
    title: article.title,
    language: language, // e.g. for Traditional Chinese (Taiwan) as requested
  };

  const commentCountConfig = {
    url: article.url,
    identifier: article.id,
    title: article.title,
  };

  return (
    <div id="disqus-comments-container" className="flex flex-col w-full font-mono">
      {/* Header with CommentCount badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-[#10131a] border border-[#00f0ff]/30 rounded-t-lg">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#00f0ff] text-base">forum</span>
          <span className="text-xs font-bold text-[#7df4ff] tracking-wider">
            ORBITAL COMMS // DISQUS CHANNEL
          </span>
          <span className="text-[10px] bg-[#00f0ff]/10 text-[#00dbe9] border border-[#00f0ff]/30 px-1.5 py-0.5 rounded">
            {shortname}
          </span>
        </div>

        {/* CommentCount component integration */}
        <div className="flex items-center gap-1.5 text-xs text-[#72ff70] bg-[#72ff70]/10 border border-[#72ff70]/30 px-2 py-0.5 rounded">
          <span className="material-symbols-outlined text-sm">chat_bubble</span>
          <CommentCount
            shortname={shortname}
            config={commentCountConfig}
          >
            {/* Placeholder Text */}
            Comments
          </CommentCount>
        </div>
      </div>

      {/* DiscussionEmbed wrapper */}
      <div className="p-4 bg-[#0b0e14] border-x border-b border-[#00f0ff]/30 rounded-b-lg min-h-[220px]">
        {hasError ? (
          <div className="p-4 text-center text-xs text-[#FF0055] border border-[#FF0055]/30 rounded bg-[#FF0055]/10">
            Unable to load Disqus communications stream. Verify network access and cross-origin permissions.
          </div>
        ) : (
          <div className="disqus-embed-wrapper text-[#b9cacb]">
            <DiscussionEmbed
              shortname={shortname}
              config={disqusConfig}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default DisqusComments;
