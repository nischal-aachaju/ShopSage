import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProductCategory } from '../../api/product';
import Button from '../UI/Button';

const ProductCategory = () => {
    const [categories, setCategories] = useState([]);
    const [status, setStatus] = useState('loading');
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const fetchProductCategory = async () => {
            try {
                const response = await getProductCategory();
                setCategories(response.data);

                setStatus('ready');
            } catch (error) {
                console.error('Error fetching product categories:', error);
                setStatus('error');
            }
        };

        fetchProductCategory();
    }, [attempt]);

    return (
        <section className="mx-auto max-w-310 px-6 py-16">
            <h2 className="mb-12 text-center font-['Integral_CF','Archivo_Black',sans-serif] text-3xl font-bold uppercase text-black md:text-5xl">
                Product Categories
            </h2>

            {status === 'error' && (
                <div className="flex flex-col items-center gap-4">
                    <p className="text-center text-red-600">Could not load categories.</p>
                    <Button
                        variant="secondary"
                        onClick={() => setAttempt((count) => count + 1)}
                    >
                        Retry
                    </Button>
                </div>
            )}

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {status === 'loading'
                    ? Array.from({ length: 4 }, (_, i) => (
                        <div key={i} className="h-32 animate-pulse rounded-xl bg-gray-200" />
                    ))
                    : categories.map((category) => {

                        const name = typeof category === 'string' ? category : category.name;

                        return (
                            <Link
                                key={name}
                                to={`/products/category/${encodeURIComponent(name)}`}
                                className="cursor-pointer flex h-32 items-center justify-center rounded-xl bg-ternary p-4 text-center transition hover:bg-black hover:text-white"
                            >
                                <h3 className="text-xl font-bold">{name}</h3>
                            </Link>
                        );
                    })}
            </div>
        </section>
    );
};

export default ProductCategory;
