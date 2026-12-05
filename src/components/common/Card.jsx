import { motion } from "framer-motion";
import { classNames } from "../../utils/helpers";

const Card = ({
  children,
  className = "",
  padding = "p-5",
  hover = false,
  onClick,
  ...props
}) => {
  const Component = hover || onClick ? motion.div : "div";
  const motionProps =
    hover || onClick
      ? {
          whileHover: {
            y: -2,
            boxShadow: "0 10px 25px -5px rgba(250,166,26,0.10)",
          },
          transition: { duration: 0.2 },
        }
      : {};

  return (
    <Component
      className={classNames(
        "card",
        padding,
        onClick ? "cursor-pointer" : "",
        className,
      )}
      onClick={onClick}
      {...motionProps}
      {...props}
    >
      {children}
    </Component>
  );
};

export default Card;
