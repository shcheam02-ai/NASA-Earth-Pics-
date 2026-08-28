import React, { Component } from 'react';
import { DiscussionEmbed, CommentCount } from 'disqus-react';

export interface Article {
  id: string;
  title: string;
  url: string;
}

interface ArticleDiscussionProps {
  article: Article;
  shortname?: string;
  language?: string;
}

export class ArticleDiscussion extends Component<ArticleDiscussionProps> {
  public props: ArticleDiscussionProps;

  constructor(props: ArticleDiscussionProps) {
    super(props);
    this.props = props;
  }

  render() {
    const shortname = this.props.shortname || 'nasa-earth-command-test';
    const language = this.props.language || 'zh_TW';

    return (
      <div id="article-disqus-discussion" className="w-full flex flex-col font-mono">
        <div className="flex items-center justify-between p-3 bg-[#10131a] border border-[#00f0ff]/30 rounded-t-lg">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#00f0ff] text-base">forum</span>
            <span className="text-xs font-bold text-[#7df4ff] tracking-wider uppercase truncate max-w-[280px] sm:max-w-md">
              COMMUNITY COMM // {this.props.article.title}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-[#72ff70] bg-[#72ff70]/10 border border-[#72ff70]/30 px-2 py-0.5 rounded">
            <span className="material-symbols-outlined text-sm">chat_bubble</span>
            <CommentCount
              shortname={shortname}
              config={{
                url: this.props.article.url,
                identifier: this.props.article.id,
                title: this.props.article.title,
              }}
            >
              {/* Placeholder Text */}
              Comments
            </CommentCount>
          </div>
        </div>

        <div className="p-4 bg-[#0b0e14] border-x border-b border-[#00f0ff]/30 rounded-b-lg">
          <DiscussionEmbed
            shortname={shortname}
            config={{
              url: this.props.article.url,
              identifier: this.props.article.id,
              title: this.props.article.title,
              language: language, // e.g. for Traditional Chinese (Taiwan)
            }}
          />
        </div>
      </div>
    );
  }
}

export default ArticleDiscussion;
