export default function SpamBadge({ isSpam }) {
  return (
    <span className={`badge ${isSpam ? 'badge-spam' : 'badge-ham'}`}>
      <span className="badge-dot" />
      {isSpam ? 'Spam' : 'Not Spam'}
    </span>
  );
}
