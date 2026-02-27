import React from 'react';
import clsx from 'clsx';
import { PostStatus } from '../types';

const StatusPill = ({ status }: { status: PostStatus }) => {
  let colorClass = '';
  let label = '';
  let animate = false;

  switch (status) {
    case 'queued':
      colorClass = 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      label = 'Queued';
      break;
    case 'ready-to-publish':
      colorClass = 'bg-teal-500/10 text-teal-500 border-teal-500/20';
      label = 'Ready to Publish';
      break;
    case 'publishing':
      colorClass = 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      label = 'Publishing...';
      animate = true;
      break;
    case 'held-for-review':
      colorClass = 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      label = 'Held for Review';
      animate = true;
      break;
    case 'published':
      colorClass = 'bg-green-500/10 text-green-500 border-green-500/20';
      label = 'Published';
      break;
    case 'failed':
      colorClass = 'bg-red-500/10 text-red-500 border-red-500/20';
      label = 'Failed';
      break;
    case 'draft':
      colorClass = 'bg-gray-500/10 text-gray-500 border-gray-500/20';
      label = 'Draft';
      break;
    default:
      colorClass = 'bg-gray-500/10 text-gray-500';
      label = status;
  }

  return (
    <span className={clsx(
      "px-2 py-1 rounded-full text-xs font-medium border flex items-center gap-1.5 w-fit",
      colorClass,
      animate && "animate-pulse"
    )}>
      {animate && <span className="w-1.5 h-1.5 rounded-full bg-current"></span>}
      {label}
    </span>
  );
};

export default StatusPill;
