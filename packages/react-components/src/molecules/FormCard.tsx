import { Card } from '../atoms';
import FormSection from './FormSection';

export type FormCardProps = {
  title?: string;
  description?: string | React.ReactNode;
  headerDecorator?: React.ReactNode;
  children?: React.ReactNode;
};

const FormCard: React.FC<FormCardProps> = ({
  children,
  title,
  description,
  headerDecorator,
}) => (
  <Card stroke={false} shadow={true}>
    <FormSection
      title={title}
      headerDecorator={headerDecorator}
      description={description}
    >
      {children}
    </FormSection>
  </Card>
);

export default FormCard;
