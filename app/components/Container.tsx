interface ContainerProps {
  children: React.ReactNode;
}

/** Page width: fills the screen up to 1536px, with side padding. */
const Container: React.FC<ContainerProps> = ({ children }) => {
  return <div className="w-full lg:w-[80%] mx-auto px-4 lg:px-0">{children}</div>;
};

export default Container;
