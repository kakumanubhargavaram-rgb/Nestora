interface Props {
  message: string;
}
const ErrorMsg = ({ message }: Props) => (
  <div className="alert alert-error">{message}</div>
);
export default ErrorMsg;
