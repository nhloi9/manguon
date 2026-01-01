import {Button, Result} from 'antd';
import {useNavigate} from 'react-router-dom';

const NotFoundPage = () => {
	const navigate = useNavigate();
	return (
		<Result
			status="404"
			title="404"
			subTitle="Xin lỗi, trang bạn truy cập không tồn tại."
			extra={
				<Button
					className="bg-blue-400"
					onClick={() => navigate('/')}
				>
					Back Home
				</Button>
			}
		/>
	);
};

export default NotFoundPage;
