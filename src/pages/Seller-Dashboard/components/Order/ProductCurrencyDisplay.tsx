import { useParams } from 'react-router-dom';
import { useGetOrderByIdQuery } from '@/Redux/Features/Order/Order.api';
import { Spinner } from '@/components/ui/spinner';

export default function ProductCurrencyDisplay() {
  const { id } = useParams();
  const { data, isLoading } = useGetOrderByIdQuery(id!);

  if (isLoading) {
    return (
      <div className="text-center min-h-20 grid place-content-center">
        <Spinner />
      </div>
    );
  }

  const orderData = data?.data;
  const products = orderData?.products || [];

  // Group products by currency
  const productsByCurrency = products.reduce((acc: any, product: any) => {
    const currency = product.currency || 'BHD';
    if (!acc[currency]) {
      acc[currency] = [];
    }
    acc[currency].push(product);
    return acc;
  }, {});

  return (
    <div className="w-full bg-white p-6 sm:p-8 border-gray-100 border rounded-2xl mt-6">
      <h2 className="text-xl font-semibold mb-6">Order Items</h2>

      {Object.entries(productsByCurrency).map(([currency, currencyProducts]: [string, any]) => (
        <div key={currency} className="mb-6 last:mb-0">
          <h3 className="text-md font-semibold text-gray-700 mb-3 bg-gray-50 p-3 rounded-lg">
            Products in {currency}
          </h3>
          <div className="space-y-3">
            {currencyProducts.map((product: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition">
                <div className="flex items-center gap-4 flex-1">
                  {product.productId?.mainImageUrl && (
                    <img 
                      src={product.productId.mainImageUrl} 
                      alt={product.productId.productName}
                      className="w-16 h-16 object-cover rounded-lg border border-gray-200"
                    />
                  )}
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">
                      {product.productId?.productName || 'Product'}
                    </h4>
                    <p className="text-sm text-gray-600">Quantity: {product.quantity}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">{currency} {product.price.toFixed(3)}</p>
                  <p className="font-semibold text-gray-900">
                    {currency} {product.total.toFixed(3)}
                  </p>
                </div>
              </div>
            ))}
            {/* Subtotal for this currency */}
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg font-semibold">
              <span>Subtotal ({currency})</span>
              <span>
                {currency}{' '}
                {currencyProducts
                  .reduce((sum: number, p: any) => sum + p.total, 0)
                  .toFixed(3)}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}